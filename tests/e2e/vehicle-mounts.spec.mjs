/**
 * Weapon mounts and what a vehicle's mods change — TODOs 234 and 265, in a live world (TESTING §78a, §78b, §78c).
 *
 * A pack Ares Roadmaster is copied as a test vehicle (Player2 owns it) and set to the figures each TESTING section names.
 * Mods come from the packs as embedded `vehiclemod`s (what a drop makes; the preCreateItem hook prices them). Assertions read
 * the prepared vehicle (`system.attributes.X.value`, `derived.ew`) — what every roll reads through `vehicleStat` — and
 * `VehicleMods.effective` / `VehicleMounts.summary`, the same calls the sheet's Stats and Mods tabs render. The sheet itself
 * is rendered once per section to check the "→ N" arrows and the Mount dropdown.
 */
import { test, expect } from './fixtures.mjs';
import { deleteActors, sweepTestActors, fireAndForget } from './foundry.mjs';
import { SYS, packRef } from './mods.mjs';

const CAR = '__TEST Mount Car';
const VEHICLES = ['sr3e-sr3-vehicles', 'sr3e-r3-vehicles'];
const VMODS = ['sr3e-r3-vehicle-mods', 'sr3e-sr3-vehicle-mods'];

/** Copy the Roadmaster as CAR, with `stats` written to `system.attributes.X.base` (and `ew`, `cost`, `vehicleType`). */
async function makeCar(gm, stats = {}, extra = {}) {
  const rm = await packRef(gm, VEHICLES, 'Ares Roadmaster');
  return gm.evaluate(async ({ u, n, stats, extra }) => {
    const d = (await fromUuid(u)).toObject();
    delete d._stats;
    d.name = n;
    d.ownership = { default: 0, [game.users.getName('Player2').id]: 3 };
    d.items = [];
    for (const [k, v] of Object.entries(stats)) foundry.utils.setProperty(d, `system.attributes.${k}.base`, v);
    for (const [k, v] of Object.entries(extra)) foundry.utils.setProperty(d, `system.${k}`, v);
    const a = await Actor.create(d);
    await a.unsetFlag('The2ndChumming3e', 'isTemplate');
    return a.id;
  }, { u: rm.uuid, n: CAR, stats, extra });
}

/** Add a pack mod (by name or /regex/) at a rating; returns the new item's id. */
async function add(page, name, rating = null, packs = VMODS) {
  const ref = await packRef(page, packs, name);
  return page.evaluate(async ({ n, u, rating }) => {
    const d = (await fromUuid(u)).toObject();
    if (rating != null) d.system.rating = rating;
    const [it] = await game.actors.getName(n).createEmbeddedDocuments('Item', [d]);
    return it.id;
  }, { n: CAR, u: ref.uuid, rating });
}

const del = (page, ids) => page.evaluate(({ n, ids }) => game.actors.getName(n).deleteEmbeddedDocuments('Item', ids), { n: CAR, ids });

/** The prepared vehicle and the two summaries. */
const state = page => page.evaluate(async ({ SYS, n }) => {
  const { VehicleMods } = await import(`${SYS}vehicle-mods.mjs`);
  const { VehicleMounts } = await import(`${SYS}vehicle-mounts.mjs`);
  const v = game.actors.getName(n);
  const eff = VehicleMods.effective(v, v.items);
  const val = Object.fromEntries(Object.entries(eff.stats).map(([k, s]) => [k, VehicleMods.stat(v, k)]));
  const m = VehicleMounts.summary(v, v.items);
  return { val, own: Object.fromEntries(Object.entries(eff.stats).map(([k, s]) => [k, s.own])),
    from: Object.fromEntries(Object.entries(eff.stats).map(([k, s]) => [k, s.from.map(f => `${f.name}: ${f.change} (${f.page})`).join('; ')])),
    warnings: eff.warnings.join('\n'), notes: eff.notes.join('\n'),
    mounts: { points: m.points, list: m.mounts.map(x => ({ name: x.name, weapons: x.weapons, used: x.weaponValueUsed, of: x.weaponValue })),
      sig: m.signature, warnings: m.warnings.join('\n'), notes: m.notes.join('\n') } };
}, { SYS, n: CAR });

/** Render the vehicle sheet in this client and return its HTML text and the elements asked for. */
const sheetHtml = page => page.evaluate(async n => {
  const a = game.actors.getName(n);
  await a.sheet.render({ force: true });
  await new Promise(r => setTimeout(r, 400));
  const html = a.sheet.element.innerHTML;
  const text = a.sheet.element.innerText;
  await a.sheet.close();
  return { html, text };
}, CAR);

test.describe('vehicle weapon mounts and mod effects (TODOs 234, 265 — §78a, §78b, §78c)', () => {
  let id = null;
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); });
  test.afterEach(async ({ janitor }) => { if (id) await deleteActors(janitor.page, [id]); id = null; await sweepTestActors(janitor.page); });

  test('§78a: mounts against Body, weapons on them, firmpoint warning, turret recoil, pintle/ring box, orphaned mount', async ({ player2, janitor }) => {
    const p = player2.page;
    id = await makeCar(janitor.page, { body: 4, sig: 4 });
    await expect.poll(() => p.evaluate(n => !!game.actors.getName(n)?.isOwner, CAR)).toBe(true);
    await add(p, 'External Hardpoint (Vehicle)');
    const firm = await add(p, 'Internal Firmpoint (Vehicle)');
    const turret = await add(p, '/^Small Turret \\(Vehicle\\)$/');
    let s = await state(p);
    expect(s.mounts.points, 'Mounts 7 / 4 (Body), 3 over').toEqual({ used: 7, of: 4, over: 3 });
    expect(s.mounts.warnings).toMatch(/The mounts take 7 points .*3 over \(R3R p\.135\)/);
    expect(s.mounts.sig.reduction, 'Signature −2: external −1, one turret −1').toBe(2);
    expect(s.mounts.sig.notes.join('; ')).toMatch(/external mounts −1 \(R3R p\.136\); 1 turret −1 \(R3R p\.140\); −1 more while an internal mount's weapon is out/);
    expect(s.val.sig, 'the Stats tab Sig: two lower, applied (SR3 p.307)').toBe(s.own.sig - 2);

    // Weapons: Ultimax MMG and a vehicle autocannon on the Small Turret.
    const mmg = await add(p, 'Ultimax MMG', null, ['sr3e-sr3-firearms']);
    const ac = await add(p, '/Autocannon/', null, ['sr3e-sr3-vehicle-weapons', 'sr3e-r3-vehicle-weapons']);
    const html0 = await sheetHtml(p);
    expect(html0.html, 'each weapon row has a Mount dropdown naming the mounts').toMatch(/Small Turret[\s\S]*Internal Firmpoint|Internal Firmpoint[\s\S]*Small Turret/);
    await p.evaluate(({ n, ids, m }) => game.actors.getName(n).updateEmbeddedDocuments('Item', ids.map(_id => ({ _id, 'system.mountId': m }))),
      { n: CAR, ids: [mmg, ac], m: turret });
    s = await state(p);
    const t = s.mounts.list.find(x => /^Small Turret/.test(x.name));
    expect(t.weapons.length, 'both listed under the turret').toBe(2);
    expect([t.used, t.of], 'Weapon Value 5 / 3').toEqual([5, 3]);
    expect(s.mounts.warnings).toMatch(/carries Weapon Value 5; it takes 3/);
    expect(s.mounts.notes).toMatch(/Ultimax MMG on Small Turret.*: a personal firearm .*needs a firearm conversion kit \(R3R p\.136\)/);

    // Fire it from the turret: the dialog's mount line, no heavy double; FA 10 with comp 0 is +5.
    await fireAndForget(p, `const a = game.actors.getName(${JSON.stringify(CAR)}); const w = a.items.get(${JSON.stringify(mmg)});
      await game.sr3e.SR3EItem._promptFireMode(['FA'], a, w, true, false, {});`);
    const dlg = p.locator('.application.dialog').filter({ has: p.locator('.window-title', { hasText: /Ultimax MMG — Fire Mode/ }) }).first();
    await dlg.waitFor({ state: 'visible', timeout: 20_000 });
    await expect(dlg.locator('.sr-mount-recoil')).toContainText(/Small Turret.*: recoil halved before compensation, no heavy-weapon doubling \(R3R p\.140\)/);
    await expect(dlg).not.toContainText('Heavy weapon: 2×');
    await expect(dlg.locator('#sr-mount-comp'), 'a turret has no Mount RC box').toHaveCount(0);
    await dlg.locator('.header-control[data-action="close"], button[data-action="close"]').first().click();
    const fa = await p.evaluate(() => game.sr3e.SR3EItem.recoilTN({ mode: 'FA', roundsBefore: 0, roundsThisShot: 10, totalComp: 0, isHeavy: true, isShotgun: false, halve: true }));
    expect(fa, 'FA 10 on a turret: ⌊10 ÷ 2⌋ = +5, not +20').toBe(5);

    // Firmpoint: the MMG moved there → warned, not refused.
    await p.evaluate(({ n, w, m }) => game.actors.getName(n).updateEmbeddedDocuments('Item', [{ _id: w, 'system.mountId': m }]), { n: CAR, w: mmg, m: firm });
    s = await state(p);
    expect(s.mounts.warnings).toMatch(/Ultimax MMG is on Internal Firmpoint.*, a firmpoint — heavy weapons/);
    expect(await p.evaluate(({ n, w }) => game.actors.getName(n).items.get(w).system.mountId, { n: CAR, w: mmg })).toBe(firm);

    // Pintle / Ring: a Mount box at 2 / 6; changing it does not rewrite the gun's RC or the vehicle's comp.
    for (const [mount, rc] of [['/^Pintle Mount \\(Vehicle\\)$/', 2], ['/^Ring Mount \\(Vehicle\\)$/', 6]]) {
      const mid = await add(p, mount);
      await p.evaluate(({ n, w, m }) => game.actors.getName(n).updateEmbeddedDocuments('Item', [{ _id: w, 'system.mountId': m }]), { n: CAR, w: mmg, m: mid });
      const before = await p.evaluate(({ n, w }) => { const a = game.actors.getName(n); return [a.items.get(w).system.recoilMod ?? 0, a.system.recoilCompensation ?? 0]; }, { n: CAR, w: mmg });
      await fireAndForget(p, `const a = game.actors.getName(${JSON.stringify(CAR)}); const w = a.items.get(${JSON.stringify(mmg)});
        await game.sr3e.SR3EItem._promptFireMode(['FA'], a, w, true, false, {});`);
      await dlg.waitFor({ state: 'visible', timeout: 20_000 });
      await expect(dlg.locator('#sr-mount-comp')).toHaveValue(String(rc));
      const total = Number(await dlg.locator('#sr-total-comp').textContent());
      const parts = await dlg.evaluate(el => ['#sr-actor-comp', '#sr-weapon-comp', '#sr-mount-comp'].map(s => Number(el.querySelector(s)?.value ?? 0)));
      expect(total, 'the total includes the Mount box').toBe(parts[0] + parts[1] + parts[2]);
      await dlg.locator('#sr-mount-comp').fill('9');
      await dlg.locator('#sr-mount-comp').dispatchEvent('input');
      await dlg.locator('.header-control[data-action="close"], button[data-action="close"]').first().click();
      const after = await p.evaluate(({ n, w }) => { const a = game.actors.getName(n); return [a.items.get(w).system.recoilMod ?? 0, a.system.recoilCompensation ?? 0]; }, { n: CAR, w: mmg });
      expect(after, 'the gun’s RC and the vehicle’s comp are not rewritten').toEqual(before);
      await del(p, [mid]);
    }

    // Delete the turret with the autocannon on it → its dropdown reads "a mount no longer here", the Mods tab warns.
    await del(p, [turret]);
    s = await state(p);
    expect(s.mounts.warnings).toMatch(/names a mount that is not on this vehicle/);
    expect((await sheetHtml(p)).html).toContain('⚠ a mount no longer here');
  });

  test('§78a: a personal gun on a character fires with no mount line and no Mount box', async ({ player2, janitor }) => {
    const p = player2.page;
    const { createTestActor } = await import('./foundry.mjs');
    const a = await createTestActor(janitor.page, { name: '__TEST Gunner', ownerUserName: 'Player2', withToken: false });
    try {
      const ref = await packRef(p, ['sr3e-sr3-firearms'], 'Ultimax MMG');
      const wid = await p.evaluate(async ({ id, u }) => (await game.actors.get(id).createEmbeddedDocuments('Item', [(await fromUuid(u)).toObject()]))[0].id, { id: a.id, u: ref.uuid });
      await fireAndForget(p, `const a = game.actors.get(${JSON.stringify(a.id)}); const w = a.items.get(${JSON.stringify(wid)});
        await game.sr3e.SR3EItem._promptFireMode(['FA'], a, w, true, false, {});`);
      const dlg = p.locator('.application.dialog').filter({ has: p.locator('.window-title', { hasText: /Ultimax MMG — Fire Mode/ }) }).first();
      await dlg.waitFor({ state: 'visible', timeout: 20_000 });
      await expect(dlg.locator('.sr-mount-recoil')).toHaveCount(0);
      await expect(dlg.locator('#sr-mount-comp')).toHaveCount(0);
      await expect(dlg, 'the heavy double still shows on a personal MMG').toContainText('Heavy weapon: 2×');
      await dlg.locator('.header-control[data-action="close"], button[data-action="close"]').first().click();
    } finally {
      await deleteActors(janitor.page, [a.id]);
    }
  });

  test('§78b: armour, ablative, rated systems, the typed figure stays own, concealed vs standard', async ({ player2, janitor }) => {
    const p = player2.page;
    id = await makeCar(janitor.page, { body: 4, armor: 2, handling: 4, handlingOffRoad: 4, sensor: 2, pilot: 1 }, { 'ew.ecm': 0 });
    await expect.poll(() => p.evaluate(n => !!game.actors.getName(n)?.isOwner, CAR)).toBe(true);
    const va = await add(p, 'Vehicle Armor (Vehicle)', 6);
    let s = await state(p);
    expect([s.own.armor, s.val.armor], 'Armor own 2, → 8').toEqual([2, 8]);
    expect(s.from.armor).toMatch(/Vehicle Armor.*: \+6 \(R3R p\.131\)/);
    expect([s.val.handling, s.val.handlingOffRoad], '6 points added: Handling +1 on- and off-road').toEqual([5, 5]);
    const sheet = await sheetHtml(p);
    expect(sheet.html).toMatch(/→ 8/);
    expect(sheet.html, 'the Mods tab lists what the mods change').toContain('Armor 2 → 8</strong>');

    const ab = await add(p, 'Ablative Armor (Vehicle)', 1);
    s = await state(p);
    expect(s.val.armor, 'Armor 8 is already past Body 4').toBe(8);
    expect(s.notes).toMatch(/raised only to the vehicle's Body 4/);
    await del(p, [va]);
    s = await state(p);
    expect(s.val.armor, 'Ablative alone: 2 → 4 (Body), not past').toBe(4);
    await del(p, [ab]);

    const sen = await add(p, 'Sensors (Vehicle)', 5);
    expect((await state(p)).val.sensor).toBe(5);
    await p.evaluate(({ n, i }) => game.actors.getName(n).updateEmbeddedDocuments('Item', [{ _id: i, 'system.rating': 1 }]), { n: CAR, i: sen });
    s = await state(p);
    expect(s.val.sensor, 'Sensors 1: the higher of the two stays').toBe(2);
    expect(s.notes).toMatch(/no higher than the vehicle's Sensor 2/);
    await add(p, 'Advanced Drone Pilot (Vehicle)', 3);
    await add(p, 'ECM (Vehicle)', 2);
    s = await state(p);
    expect([s.val.pilot, s.val.ecm], 'Pilot 3, ECM 2').toEqual([3, 2]);

    // Typing a stat: Armor 2 → 3 with Vehicle Armor 6 → saved 3, arrow 9; nothing derived is saved.
    await add(p, 'Vehicle Armor (Vehicle)', 6);
    await p.evaluate(n => game.actors.getName(n).update({ 'system.attributes.armor.base': 3 }), CAR);
    s = await state(p);
    expect([s.own.armor, s.val.armor]).toEqual([3, 9]);
    const stored = await p.evaluate(n => game.actors.getName(n).toObject().system.attributes.armor.base, CAR);
    expect(stored, 'the typed figure is what is stored').toBe(3);

    // Concealed with standard armour → warned, both counted.
    await add(p, 'Concealed Armor (Vehicle)', 1);
    s = await state(p);
    expect(s.warnings).toMatch(/Concealed Armor is not compatible with standard vehicle armor \(R3R p\.132\)/);
    expect(s.val.armor, 'both still counted').toBe(3 + 6 + 1);
    // A Body 0 drone with armour → warned.
    await p.evaluate(n => game.actors.getName(n).update({ 'system.attributes.body.base': 0 }), CAR);
    expect((await state(p)).warnings).toMatch(/Body 0 cannot carry vehicle armor/);
  });

  test('§78c: drive-by-wire price and split, suspensions, turbo, signature mods, mounts lower Sig', async ({ player2, janitor }) => {
    const p = player2.page;
    id = await makeCar(janitor.page, { body: 4, handling: 4, handlingOffRoad: 5, speed: 100, accel: 10, sig: 4 }, { cost: 40000, vehicleType: 'car' });
    await expect.poll(() => p.evaluate(n => !!game.actors.getName(n)?.isOwner, CAR)).toBe(true);
    const dbw = await add(p, 'Drive-by-Wire System (Vehicle)', 1);
    const cost = id => p.evaluate(({ n, i }) => game.actors.getName(n).items.get(i).system.cost, { n: CAR, i: id });
    expect(await cost(dbw), 'Cost fills 0.25 × 40,000 at level 1').toBe(10000);
    const priced = rating => p.evaluate(async ({ SYS, n, i, rating }) => {
      const { VehicleMods } = await import(`${SYS}vehicle-mods.mjs`);
      const a = game.actors.getName(n); const m = a.items.get(i);
      await m.update({ 'system.rating': rating });
      return VehicleMods.price(m, a, a.items);
    }, { SYS, n: CAR, i: dbw, rating });
    expect(await priced(2), 'level 2 → the price line reads 20,000¥').toBe(20000);
    expect(await cost(dbw), 'Cost stays what was filled').toBe(10000);
    let s = await state(p);
    expect([s.val.handling, s.val.handlingOffRoad]).toEqual([2, 3]);
    expect(s.notes, 'the Mods tab asks for the split').toMatch(/one-time \+10% split/);
    await p.evaluate(({ n, i }) => game.actors.getName(n).updateEmbeddedDocuments('Item', [{ _id: i, 'system.dbwSplit.accel': 6, 'system.dbwSplit.speed': 4 }]), { n: CAR, i: dbw });
    s = await state(p);
    expect([s.val.speed, s.val.accel], 'Speed 104, Accel 11 (0.6 rounds to 1)').toEqual([104, 11]);
    const turbo = await add(p, 'Turbocharging/Superconductive Drive (Vehicle)', 2);
    await p.evaluate(({ n, i }) => game.actors.getName(n).updateEmbeddedDocuments('Item', [{ _id: i, 'system.dbwSplit.accel': 0, 'system.dbwSplit.speed': 10 }]), { n: CAR, i: dbw });
    expect((await state(p)).val.speed, 'Speed 10% of 130 after every other change').toBe(143);
    await del(p, [turbo]);
    const legal = await p.evaluate(async () => {
      const pack = game.packs.get('The2ndChumming3e.sr3e-r3-vehicle-mods');
      const docs = await pack.getDocuments();
      const names = ['Drive-by-Wire System', 'Improved Suspension', 'Off-Road Suspension', 'Turbocharging/Superconductive Drive',
        'Radar-Absorbent Materials', 'Thermal Baffles', 'Active Thermal Masking', 'Improved Control Surfaces', 'Noisemaker Dispenser'];
      return names.map(n => [n, docs.find(d => d.name.startsWith(n))?.system.legality ?? null]);
    });
    for (const [n, l] of legal) expect(l, `${n} reads Legality "Legal"`).toMatch(/^Legal$/);

    const sus = await add(p, 'Improved Suspension (Vehicle)', 1);
    expect((await state(p)).warnings).toMatch(/may not be used with drive-by-wire/);
    await del(p, [sus, dbw]);
    const off = await add(p, 'Off-Road Suspension (Vehicle)', 2);
    s = await state(p);
    expect([s.val.handlingOffRoad, s.val.handling, s.val.speed]).toEqual([3, 6, 85]);
    await del(p, [off]);

    await add(p, 'Turbocharging/Superconductive Drive (Vehicle)', 2);
    s = await state(p);
    expect([s.val.speed, s.val.accel, s.val.sig], 'Turbo 2: Speed +30, Accel +2, Sig −2').toEqual([130, 12, 2]);
    const ram = await add(p, 'Radar-Absorbent Materials (Vehicle)', 3);
    const baf = await add(p, 'Thermal Baffles (Vehicle)', 2);
    expect(await cost(ram)).toBe(675000);
    expect(await cost(baf)).toBe(40000);
    const b = await p.evaluate(async ({ SYS, n }) => {
      const { VehicleBudget } = await import(`${SYS}vehicle-budget.mjs`);
      const v = game.actors.getName(n);
      const r = VehicleBudget.summary(v, v.items.filter(i => i.type === 'vehiclemod')).rows.find(x => /^Thermal Baffles/.test(x.name));
      return [r.cf, r.load];
    }, { SYS, n: CAR });
    expect(b, 'the budget counts 6 CF and 400 kg for Thermal Baffles 2').toEqual([6, 400]);
    expect((await state(p)).val.sig, 'Sig 2 + 5').toBe(7);
    const mask = await add(p, 'Active Thermal Masking (Vehicle)', 1);
    s = await state(p);
    expect(s.val.sig, 'masking: no Sig change').toBe(7);
    expect(s.notes).toMatch(/while it runs \(55 minutes\)/);
    await p.evaluate(n => { const a = game.actors.getName(n); return a.deleteEmbeddedDocuments('Item', a.items.filter(i => /^Turbocharging/.test(i.name)).map(i => i.id)); }, CAR);
    expect((await state(p)).warnings, 'masking with no turbocharging is warned').toMatch(/Active Thermal Masking 1 — one level for each level of engine customization \(turbocharging 0\)/);
    await del(p, [mask, ram, baf]);

    const sig0 = (await state(p)).val.sig;
    await add(p, 'External Hardpoint (Vehicle)');
    await add(p, '/^Small Turret \\(Vehicle\\)$/');
    s = await state(p);
    expect(s.val.sig, 'two lower from the mounts').toBe(sig0 - 2);
    expect(s.from.sig).toMatch(/weapon mounts: −2 \(SR3 p\.307\)/);
  });
});
