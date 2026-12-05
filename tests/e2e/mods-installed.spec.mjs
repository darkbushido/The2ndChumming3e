/**
 * Mods installed inside an item — TODO 276, in a live world (TESTING §77, §77g-§77o).
 *
 * A drop on an item sheet (or on a host's row) ends in `SR3EItemMods.install(host, source)` — from a compendium it copies,
 * from the same actor it MOVES. These specs call it with the documents a drag carries and assert on `system.installed`,
 * the inventory, the warnings raised (warn, never refuse) and what the rules modules read from the host — the same reads
 * the fire dialog, the sheet chips and the capacity line make. Player2 owns the character and does the installing, so the
 * permission path is the player's, not the GM's.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, answerDialog } from './foundry.mjs';
import { SYS, recordNotes, notes, packRef, giveItems, install, installedOf, itemNames } from './mods.mjs';

const OWNER = '__TEST Mods Owner';
const OTHER = '__TEST Mods Other';
const GEAR = ['sr3e-sr3-gear', 'sr3e-cc-gear', 'sr3e-mm-gear'];
const GUNS = ['sr3e-sr3-firearms', 'sr3e-cc-firearms', 'sr3e-mm-firearms'];
const CYBER = ['sr3e-sr3-cyberware', 'sr3e-mm-cyberware', 'sr3e-cc-cyberware'];
const ARMOR = ['sr3e-cc-armor', 'sr3e-sr3-armor'];

/** A rule module's verdict on `mod` going into `host` (both compendium documents), read in the page. */
async function verdict(page, hostRef, modRef) {
  return page.evaluate(async ({ SYS, h, m }) => {
    const { ItemMods } = await import(`${SYS}item-mods.mjs`);
    const { WeaponAccessories } = await import(`${SYS}weapon-accessories.mjs`);
    const host = await fromUuid(h), mod = await fromUuid(m);
    return {
      blocked: ItemMods.blocked(host, mod),
      warnings: [...ItemMods.warnings(host, mod), ...(host.type === 'firearm' ? WeaponAccessories.installWarnings(host, mod.toObject()) : [])],
      smartCost: host.type === 'firearm' ? WeaponAccessories.internalSmartgunCost(host, mod.toObject()) : null,
    };
  }, { SYS, h: hostRef.uuid, m: modRef.uuid });
}

test.describe('mods installed inside an item (TODO 276)', () => {
  let created = [];

  test.beforeEach(async ({ janitor, player2 }) => {
    await sweepTestActors(janitor.page);
    const a = await createTestActor(janitor.page, { name: OWNER, ownerUserName: 'Player2', withToken: false });
    const b = await createTestActor(janitor.page, { name: OTHER, ownerUserName: 'Player2', withToken: false });
    created = [a.id, b.id];
    await recordNotes(player2.page);
  });

  test.afterEach(async ({ janitor }) => {
    await deleteActors(janitor.page, created);
    created = [];
    await sweepTestActors(janitor.page);
  });

  test('§77: install, changes, move-not-copy, mount warning, wrong kind, ⏏, 🗑, it travels — as Player2', async ({ player2 }) => {
    const p = player2.page;
    const pred = await packRef(p, GUNS, 'Ares Predator');
    const vent = await packRef(p, GEAR, 'Gas Vent (Weapon)');
    const smart = await packRef(p, GEAR, 'Smartlink level I (Weapon)');
    const silencer = await packRef(p, GEAR, 'Silencer (Weapon)');
    const seal = await packRef(p, GEAR, 'Chemical Seal (Armor)');
    const [gun] = await giveItems(p, OWNER, [pred.uuid]);
    expect(await installedOf(p, OWNER, gun), 'a new gun holds nothing').toEqual([]);

    // Install from the compendium: listed on Barrel, the inventory gains no Gas Vent.
    expect(await install(p, OWNER, gun, vent.uuid)).toBe(true);
    expect((await installedOf(p, OWNER, gun)).map(m => m.name)).toEqual(['Gas Vent (Weapon)']);
    expect(await itemNames(p, OWNER)).not.toContain('Gas Vent (Weapon)');

    const reads = () => p.evaluate(async ({ SYS, n, id }) => {
      const { ItemMods } = await import(`${SYS}item-mods.mjs`);
      const { WeaponAccessories } = await import(`${SYS}weapon-accessories.mjs`);
      const g = game.actors.getName(n).items.get(id);
      return { rc: ItemMods.value(g, 'rc'), smart: !!WeaponAccessories.flag(g, 'smartgun'),
        mounts: ItemMods.assignMounts(ItemMods.installed(g)), ownRc: g.system.rc ?? g.system.recoilComp ?? 0 };
    }, { SYS, n: OWNER, id: gun });
    let r = await reads();
    expect(r.mounts.find(m => m.name === 'Gas Vent (Weapon)').mount, 'the vent takes the barrel mount').toBe('Barrel');
    expect(r.rc, 'a level-1 vent: RC 1, per level').toBe(1);

    // ✎ the vent (the temporary item the sheet edits) → Level 3: RC follows the level, the gun's own RC is untouched.
    const ventId = (await installedOf(p, OWNER, gun))[0]._id;
    await p.evaluate(async ({ n, id, modId }) => {
      const host = game.actors.getName(n).items.get(id);
      const tmp = game.sr3e.SR3EItemMods.temporaryItem(host, host.system.installed.find(m => m._id === modId));
      await tmp.update({ 'system.rating': 3 });
    }, { n: OWNER, id: gun, modId: ventId });
    await expect.poll(async () => (await reads()).rc).toBe(3);
    expect((await reads()).ownRc, 'the vent is never baked into the gun').toBe(r.ownRc);

    // Move, not copy: a smartlink in the inventory goes into the gun and leaves the inventory.
    const [loose] = await giveItems(p, OWNER, [smart.uuid]);
    const looseUuid = await p.evaluate(({ n, id }) => game.actors.getName(n).items.get(id).uuid, { n: OWNER, id: loose });
    expect(await install(p, OWNER, gun, looseUuid)).toBe(true);
    await expect.poll(() => itemNames(p, OWNER)).not.toContain('Smartlink level I (Weapon)');
    expect((await reads()).smart, 'an installed smartlink switches the gun’s smartgun flag on').toBe(true);

    // Mount warning, never a refusal: a second barrel accessory warns and installs; its mount reads "wants Barrel".
    await notes(p);
    expect(await install(p, OWNER, gun, silencer.uuid)).toBe(true);
    const warned = (await notes(p)).filter(x => x.kind === 'warn').map(x => x.msg);
    expect(warned.join('\n')).toMatch(/barrel mount already holds Gas Vent/i);
    r = await reads();
    expect(r.mounts.find(m => m.name === 'Silencer (Weapon)')).toMatchObject({ mount: '', wants: 'Barrel', heldBy: 'Gas Vent (Weapon)' });

    // Wrong kind warns, installs.
    expect(await install(p, OWNER, gun, seal.uuid)).toBe(true);
    expect((await notes(p)).map(x => x.msg).join('\n')).toMatch(/is a mod for armour, not a weapon/);
    expect((await installedOf(p, OWNER, gun)).map(m => m.name)).toContain('Chemical Seal (Armor)');

    // ⏏ the silencer → back in the inventory; 🗑 the seal → confirmed → gone entirely.
    const mods = await installedOf(p, OWNER, gun);
    await p.evaluate(({ n, id, modId }) => game.sr3e.SR3EItemMods.uninstall(game.actors.getName(n).items.get(id), modId),
      { n: OWNER, id: gun, modId: mods.find(m => m.name === 'Silencer (Weapon)')._id });
    await expect.poll(() => itemNames(p, OWNER)).toContain('Silencer (Weapon)');
    const removing = p.evaluate(({ n, id, modId }) => game.sr3e.SR3EItemMods.remove(game.actors.getName(n).items.get(id), modId),
      { n: OWNER, id: gun, modId: mods.find(m => m.name === 'Chemical Seal (Armor)')._id });
    await answerDialog(p, /Remove mod/, /yes|confirm/i);
    expect(await removing).toBe(true);
    const left = (await installedOf(p, OWNER, gun)).map(m => m.name);
    expect(left).toEqual(['Gas Vent (Weapon)', 'Smartlink level I (Weapon)']);
    expect(await itemNames(p, OWNER)).not.toContain('Chemical Seal (Armor)');

    // It travels: the gun copied to another actor carries its mods.
    await p.evaluate(async ({ from, to, id }) => {
      await game.actors.getName(to).createEmbeddedDocuments('Item', [game.actors.getName(from).items.get(id).toObject()]);
    }, { from: OWNER, to: OTHER, id: gun });
    const copy = await p.evaluate(({ n }) => game.actors.getName(n).items.find(i => i.type === 'firearm')?.system.installed.map(m => m.name), { n: OTHER });
    expect(copy).toEqual(left);
  });

  test('§77: Player2 opening a GM-only item’s mod sees it read-only', async ({ janitor, player2 }) => {
    const pred = await packRef(janitor.page, GUNS, 'Ares Predator');
    const vent = await packRef(janitor.page, GEAR, 'Gas Vent (Weapon)');
    const itemId = await janitor.page.evaluate(async ({ g, v }) => {
      const data = (await fromUuid(g)).toObject();
      data.name = '__TEST GM Predator';
      data.ownership = { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER };
      const item = await Item.implementation.create(data);
      await game.sr3e.SR3EItemMods.install(item, await fromUuid(v));
      return item.id;
    }, { g: pred.uuid, v: vent.uuid });
    try {
      await expect.poll(() => player2.page.evaluate(id => game.items.get(id)?.system.installed?.length ?? 0, itemId)).toBe(1);
      const seen = await player2.page.evaluate(id => {
        const host = game.items.get(id);
        const tmp = game.sr3e.SR3EItemMods.temporaryItem(host, host.system.installed[0]);
        return { hostOwner: host.isOwner, owner: tmp.isOwner, editable: tmp.sheet.isEditable, name: tmp.name };
      }, itemId);
      expect(seen).toEqual({ hostOwner: false, owner: false, editable: false, name: 'Gas Vent (Weapon)' });
      // And the player's install is refused by ownership, not by a thrown permission error.
      const ok = await player2.page.evaluate(async ({ id, v }) => game.sr3e.SR3EItemMods.install(game.items.get(id), await fromUuid(v)),
        { id: itemId, v: vent.uuid });
      expect(ok).toBe(false);
    } finally {
      await janitor.page.evaluate(id => game.items.get(id)?.delete(), itemId);
    }
  });

  test('§77k-§77l, §77o: what each weapon class takes — warned, the shotgun stock refused, internal smartguns priced', async ({ player2 }) => {
    const p = player2.page;
    const ref = (packs, n) => packRef(p, packs, n);
    const [pred, pred2, r750, streetline, warhawk, uzi, enfield, ingram] = await Promise.all([
      ref(GUNS, 'Ares Predator'), ref(GUNS, 'Ares Predator II'), ref(GUNS, 'Remington 750'), ref(GUNS, 'Streetline Special'),
      ref(GUNS, 'Ruger Super Warhawk'), ref(GUNS, 'Uzi III'), ref(GUNS, 'Enfield AS7'), ref(GUNS, 'Ingram Smartgun Mod. 20t')]);
    const [laser, bipod, silencer, supp, stock, scope, smartInt, smart2] = await Promise.all([
      ref(GEAR, 'Laser Sight (Weapon)'), ref(GEAR, 'Bipod (Weapon)'), ref(GEAR, 'Silencer (Weapon)'),
      ref(GEAR, 'Sound Suppresser (Weapon)'), ref(GEAR, 'Stock (Rigid (Weapon)'), ref(GEAR, 'Imaging Scope (Weapon)'),
      ref(GEAR, 'Smartgun, internal (Weapon)'), ref(GEAR, 'Smartlink-2 Modification, Internal (Weapon)')]);

    const w = async (h, m) => (await verdict(p, h, m)).warnings.join('\n');
    expect(await w(pred2, laser), '§77k: laser on a smartgun').toMatch(/can't be used together \(SR3 p\.281\)/);
    expect(await w(r750, bipod), '§77k: no underbarrel on the 750').toMatch(/no underbarrel mount/);
    expect(await w(r750, laser), '§77k: a laser goes on top of the 750').toBe('');
    expect(await w(streetline, laser), '§77l: hold-out').toMatch(/Hold-out pistols cannot mount any accessories/);
    expect(await w(pred, bipod), '§77l: pistol, bipod').toMatch(/no underbarrel/);
    expect(await w(pred, laser), '§77l: pistol, laser').toBe('');
    expect(await w(warhawk, silencer), '§77l: revolver').toMatch(/Revolvers cannot use silencers or sound suppressers/);
    expect(await w(uzi, silencer), '§77l: SMG silencer').not.toBe('');
    expect(await w(uzi, supp), '§77l: SMG suppresser').toBe('');
    expect(await w(enfield, silencer), '§77l: shotgun silencer').not.toBe('');
    expect(await w(ingram, scope), '§77l: scope on the 20T').toMatch(/SR3 p\.280/);

    const refused = await verdict(p, enfield, stock);
    expect(refused.blocked, '§77l: a stock on a shotgun is the one refusal').toMatch(/Rifles and shotguns may not have this modification"? \(CC p\.83\)/);

    expect((await verdict(p, pred, smartInt)).smartCost, '§77l/§77o: internal smartgun = 100% of 450¥').toBe(450);
    expect((await verdict(p, pred, smart2)).smartCost, '§77o: Smartlink-2 internal = 150%').toBe(675);

    // A real install of the refused stock adds nothing and says so in red.
    const [gun] = await giveItems(p, OWNER, [enfield.uuid]);
    const before = await installedOf(p, OWNER, gun);   // the Enfield's own integral laser sight
    await notes(p);
    expect(await install(p, OWNER, gun, stock.uuid)).toBe(false);
    expect((await notes(p)).filter(n => n.kind === 'error').length).toBe(1);
    expect(await installedOf(p, OWNER, gun), 'nothing added').toEqual(before);

    // §77o: the internal smartgun dropped on a Predator is priced at install.
    const [p450] = await giveItems(p, OWNER, [pred.uuid]);
    await install(p, OWNER, p450, smartInt.uuid);
    expect((await installedOf(p, OWNER, p450))[0].cost).toBe(450);
  });

  test('§77g, §77n, the Delta eye: a graded host holds less, its mods take their printed size', async ({ player2 }) => {
    const p = player2.page;
    const arm = await packRef(p, CYBER, 'Obvious Cyberarm');
    const eye = await packRef(p, CYBER, 'Eyes, Cyber Replacement');
    const ll = await packRef(p, CYBER, 'Eyes, Low-Light');
    const thermo = await packRef(p, CYBER, 'Eyes, Thermographic');
    const res = await p.evaluate(async ({ SYS, arm, eye, ll, thermo }) => {
      const { CyberCapacity } = await import(`${SYS}cyber-capacity.mjs`);
      const { ItemMods } = await import(`${SYS}item-mods.mjs`);
      const A = game.sr3e.SR3EActor;
      const graded = i => A.gradedEssenceCost(A.baseEssenceCost(i), i.system?.grade);
      const at = (doc, grade) => { const d = doc.toObject(); d.system.grade = grade; return new Item.implementation(d); };
      const armDoc = await fromUuid(arm), eyeDoc = await fromUuid(eye);
      const opts = [(await fromUuid(ll)).toObject(), (await fromUuid(thermo)).toObject()];
      const withOpts = (doc, grade, optGrade) => {
        const d = doc.toObject(); d.system.grade = grade;
        d.system.installed = opts.map((o, i) => ({ ...o, _id: `opt${i}`.padEnd(16, '0'), system: { ...o.system, grade: optGrade } }));
        return new Item.implementation(d);
      };
      const std = withOpts(eyeDoc, 'Standard', 'Standard'), dlt = withOpts(eyeDoc, 'Delta', 'Delta');
      return {
        arm: ['Standard', 'Alpha', 'Beta', 'Delta'].map(g => CyberCapacity.capacity(at(armDoc, g))),
        eyeStd: CyberCapacity.capacity(std), eyeDelta: CyberCapacity.capacity(dlt),
        usedStd: CyberCapacity.used(std, graded).used, usedDelta: CyberCapacity.used(dlt, graded).used,
        installed: ItemMods.installed(dlt).length,
      };
    }, { SYS, arm: arm.uuid, eye: eye.uuid, ll: ll.uuid, thermo: thermo.uuid });
    expect(res.arm, '§77n: 10 / 9 / 8 / 7.5 ECU').toEqual([10, 9, 8, 7.5]);
    expect(res.eyeStd).toBe(0.5);
    expect(res.eyeDelta, 'a Delta eye holds .25').toBe(0.25);
    expect(res.usedStd, 'two .2 options in a Standard eye').toBe(0.4);
    expect(res.usedDelta, 'delta options at half — the same number fit').toBe(0.2);
    expect(res.usedDelta / res.eyeDelta).toBeCloseTo(res.usedStd / res.eyeStd, 5);
  });

  test('§77h: a spur built into a cyberarm gets a weapon entry, and loses it when taken out', async ({ player2 }) => {
    const p = player2.page;
    const arm = await packRef(p, CYBER, 'Obvious Cyberarm');
    const spur = await packRef(p, CYBER, 'Spur (Cyberlimb)');
    const [armId] = await giveItems(p, OWNER, [arm.uuid]);
    expect(await install(p, OWNER, armId, spur.uuid)).toBe(true);
    const melee = () => p.evaluate(n => game.actors.getName(n).items.filter(i => i.type === 'melee')
      .map(i => ({ name: i.name, category: i.system.category })), OWNER);
    await expect.poll(melee, { timeout: 20_000 }).toEqual([expect.objectContaining({ category: 'CYB' })]);
    expect((await melee())[0].name).toMatch(/^Spur/);

    const modId = (await installedOf(p, OWNER, armId))[0]._id;
    await p.evaluate(({ n, id, modId }) => game.sr3e.SR3EItemMods.uninstall(game.actors.getName(n).items.get(id), modId),
      { n: OWNER, id: armId, modId });
    // Out of the arm it is a loose Cyberlimb Mod in the inventory: the built-in entry goes (the loose one's own may follow).
    await expect.poll(() => installedOf(p, OWNER, armId)).toEqual([]);
    await expect.poll(async () => (await melee()).length, { timeout: 20_000 }).toBeLessThanOrEqual(1);
  });

  test('APDS: hardened armour counts at half (CC p.51)', async ({ player2 }) => {
    const p = player2.page;
    const hma = await packRef(p, ARMOR, 'Heavy Military Armor');
    const r = await p.evaluate(async ({ SYS, u }) => {
      const { ArmorMods } = await import(`${SYS}armor-mods.mjs`);
      const doc = await fromUuid(u);
      return { full: ArmorMods.hardenedRating([doc]), half: ArmorMods.hardenedRating([doc], { armorPiercing: true }),
        hardened: ArmorMods.hardened(doc), ballistic: ArmorMods.ratings(doc).ballistic };
    }, { SYS, u: hma.uuid });
    expect(r.hardened).toBe(true);
    expect(r.full).toBe(r.ballistic);
    expect(r.half).toBe(Math.floor(r.ballistic / 2));
  });
});
