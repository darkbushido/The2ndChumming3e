/**
 * 📥 The Nullsheen importer in a live world — LIVE-CHECKS.md §236. The world's own macro is run and its box filled, as a GM does.
 * Rulebook numbers: contacts SR3 p.62, leftover cash p.63, Improved Reflexes p.169.
 */
import { readFileSync } from 'node:fs';
import { test, expect } from './fixtures.mjs';
import { sweepTestActors, clearChatAll, closeDialogs, deleteActors, fireAndForget } from './foundry.mjs';

const NAME = '__TEST Imported';
const base = JSON.parse(readFileSync(new URL('../fixtures/nullsheen-full-export.json', import.meta.url), 'utf8'));
const EXPORT = {
  ...base, street_name: NAME, name: '', chargenCash: 20000, cashSpent: 0, cash: 0, karma: 0, log: [], cyberware: [], edges: [], flaws: [],
  gear: [{ Name: 'Ares Predator (HPst)', Type: 'Firearms', Cost: '450', Amount: '2', Damage: '9M', Mode: 'SA', Ammunition: '15(c)' }],
  bioware: [], weapons: [], magical: true, magicalChoice: 'Physical Adept', attributes: { ...base.attributes, Magic: 6 }, contacts: [{ Name: 'Fixer', Type: 'purchased', Level: 1 }, { Name: 'Mr. Johnson', Type: 'free', Level: 2 }],
  powers: [{ Name: 'Imp. Reflexes Level 2', HasLevels: false, Cost: '3.00', Mods: '+4RCT,+2INI' }],
  spells: [{ Name: 'Fireball', Class: 'E', Type: 'P', Target: '4(RC)', Range: 'LOS(A)', Duration: 'I', Drain: '+1(DL)', BookPage: 'sr3.197', Rating: 5 }],
  foci: [{ Name: 'Sustaining Spell Focus lvl 2', Force: 2, Cost: 30000 / 100, Bound: 'Yes', SustainedSpell: 'Armor' }],
};

test.describe('nullsheen import', () => {
  let made = [];
  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    await clearChatAll(janitor.page);
    await janitor.page.evaluate(() => {
      window.__notes = [];
      for (const k of ['info', 'warn', 'error']) { const o = ui.notifications[k]; ui.notifications[k] = function (m, ...r) { window.__notes.push(`${k}: ${m}`); return o.call(this, m, ...r); }; }
    });
    // The macro refreshes itself from the system just after load.
    await janitor.page.waitForFunction(() => game.macros.getName('Import Nullsheen 3e Character json')?.command.includes('_augment'), null, { timeout: 60_000 });
  });
  test.afterEach(async ({ janitor }) => {
    await closeDialogs(janitor.page);
    await deleteActors(janitor.page, made);
    made = [];
  });

  async function runImport(gm, json) {
    const had = await gm.evaluate(() => { window.__notes.length = 0; return game.actors.map(a => a.id); });
    await fireAndForget(gm, 'await game.macros.getName(\'Import Nullsheen 3e Character json\').execute();');
    const box = gm.locator('#sr3json');
    await box.fill(JSON.stringify(json));
    await gm.locator('.application.dialog').filter({ has: box }).getByRole('button', { name: /^import/i }).click();
    await gm.waitForFunction(() => window.__notes.some(n => /Imported "/.test(n)) && window.__notes.some(n => /racial modifiers/.test(n)), null, { timeout: 60_000 });
    const id = await gm.evaluate(h => game.actors.find(a => !h.includes(a.id))?.id, had);
    made.push(id);
    return { id, notes: await gm.evaluate(() => window.__notes.slice()) };
  }
  const look = (gm, id) => gm.evaluate(i => { const a = game.actors.get(i), it = n => a.items.find(x => x.name.startsWith(n));
    return { nuyen: a.system.nuyen, dice: a.system.derived.initiativeDice, reaction: a.system.attributes.reaction.value - a.system.attributes.reaction.base,
      power: it('Imp. Reflexes')?.name, guns: a.items.filter(x => x.type === 'firearm').length, fire: it('Fireball')?.system.category,
      focus: a.items.filter(x => x.system.focusKind).map(x => [x.system.focusKind, x.system.focusForce, x.system.focusFor, !!x.getFlag('The2ndChumming3e', 'bonded')]) }; }, id);

  test('what was bought comes off the money, and what was bought works', async ({ janitor }) => {
    test.slow();
    const gm = janitor.page;
    const first = await runImport(gm, EXPORT);
    const a = await look(gm, first.id);
    // 2 × 450 + a 300¥ focus + the Level 2 contact's 10,000 (the Level 1 is one of the free two).
    expect(a.nuyen).toBe(20000 - 900 - 300 - 10000);
    expect(first.notes.join('\n')).toMatch(/info: .*spent 11,200¥ of 20,000¥/);
    expect(a.guns).toBe(2);
    expect(a.reaction, 'Improved Reflexes 2').toBe(4);
    expect(a.dice).toBe(3);
    expect(a.power).toBe('Imp. Reflexes [2]');
    expect(a.fire).toBe('Elemental');
    expect(a.focus).toEqual([['sustaining', 2, 'Armor', true]]);

    // Out through the sheet's own export and in again: the same nuyen, not less the gear.
    const json = await gm.evaluate(async i => {
      const { NullsheenExport } = await import('/systems/The2ndChumming3e/scripts/data/nullsheen-export.mjs');
      return NullsheenExport.build(game.actors.get(i), { table: game.sr3e.SR3E.racialModifiers, vehicles: [] }).json;
    }, first.id);
    const second = await runImport(gm, json);
    const b = await look(gm, second.id);
    expect(b.nuyen).toBe(a.nuyen);
    expect([b.reaction, b.dice, b.fire, b.guns]).toEqual([4, 3, 'Elemental', 2]);

    // Overspent.
    const third = await runImport(gm, { ...EXPORT, chargenCash: 5000 });
    expect((await look(gm, third.id)).nuyen).toBe(0);
    expect(third.notes.join('\n')).toMatch(/warn: .*6,200¥ over the starting money/);
  });

  test('what is carried weighs once each, and knives arrive as weapons to throw (SR3 p.274)', async ({ janitor }) => {
    const gm = janitor.page, each = (Name, Type, Amount, Weight, more = {}) => ({ Name, Type, Amount, Weight, Cost: '10', ...more });
    const { id } = await runImport(gm, { ...EXPORT, gear: [each('Medkit', 'Biotech', '3', '5'), each('Throwing Knife', 'Bow and crossbow', '4', '.25', { Damage: '(STR)L' }), each('10-Rnd Clip (Regular)', 'Ammunition', '2', '.5'), each('Smoke Grenade', 'Grenades', '3', '.25')] });
    const got = await gm.evaluate(async i => { const a = game.actors.get(i); await a.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 1000));
      const k = a.items.find(x => /Throwing Knife/.test(x.name)), q = n => a.items.find(x => x.name.startsWith(n))?.system.quantity;
      return { carried: [...a.sheet.element.querySelectorAll('.sr-carried-line strong')].map(e => e.textContent), knife: [k?.type, k?.system.quantity], kits: q('Medkit'), smoke: q('Smoke Grenade') }; }, id);
    expect(got).toEqual({ carried: ['17.75 kg'], knife: ['projectile', 4], kits: 3, smoke: 3 });   // 15 + 1 + 1 + .75
  });

  test('each Edge and Flaw a row at its cost, an unknown one kept and said; exported from the header and back the same (SRComp p.16)', async ({ janitor, player2 }) => {
    test.slow();
    const gm = janitor.page;
    const { id, notes } = await runImport(gm, { ...EXPORT, edges: base.edges, flaws: base.flaws });
    const rows = i => gm.evaluate(async i => { const a = game.actors.get(i), s = a.sheet; s._activeTab = 'edges'; await s.render({ force: true }); await new Promise(r => setTimeout(r, 800));
      return { items: a.items.filter(x => x.type === 'edgeflaw').map(x => `${x.name} ${x.system.points}`).sort(), tab: s.element.querySelector('.tab[data-tab="edges"]').textContent.replace(/\s+/g, ' ') }; }, i);
    const got = await rows(id); console.log('EDGES', JSON.stringify(got.items), notes.filter(n => /edge|flaw|Companion/i.test(n)).join(' | ').slice(0, 600));
    for (const e of ['Bad Karma -5', 'Combat Paralysis -4', 'Lightning Reflexes 4', 'Mystery Flaw -3', 'Uncouth -2', 'Home Brewed Edge 2']) { expect(got.items).toContain(e); expect(got.tab).toContain(e.replace(/ -?\d$/, '')); }
    expect(got.items).toHaveLength(8); expect(got.items.some(i => /^Aptitude/.test(i))).toBe(true);
    expect(notes.join('|')).toMatch(/Home Brewed Edge/); expect(notes.join('|')).toMatch(/Mystery Flaw/);

    // Out through the button in the window's header; somebody else's player has no such button.
    const label = 'Export Nullsheen JSON', has = p => p.evaluate(({ i, label }) => game.actors.get(i).sheet._getHeaderControls().some(c => c.label === label), { i: id, label });
    expect([await has(gm), await has(player2.page)]).toEqual([true, false]);
    const [file] = await Promise.all([gm.waitForEvent('download'), gm.evaluate(i => { const s = game.actors.get(i).sheet, h = s.options.actions.exportNullsheen; return (h.handler ?? h).call(s); }, id)]);
    expect(file.suggestedFilename()).toBe(`${NAME}.json`);
    const json = JSON.parse(readFileSync(await file.path(), 'utf8'));
    for (const k of ['wounds', 'ledger', 'flags', 'Reaction', 'Initiative']) expect(JSON.stringify(json), k).not.toContain(`"${k}"`);
    const again = await runImport(gm, json); expect((await rows(again.id)).items).toEqual(got.items);
    const all = i => gm.evaluate(i => { const a = game.actors.get(i), s = a.system; return { at: Object.fromEntries(Object.entries(s.attributes).map(([k, v]) => [k, v.value])), items: a.items.map(x => `${x.type}|${x.name}|${x.system.rating ?? ''}|${x.system.force ?? ''}|${x.system.quantity ?? ''}|${x.system.points ?? ''}`).sort(), nuyen: s.nuyen }; }, i);
    expect(await all(again.id)).toEqual(await all(id));
  });

  test('vehicles, the Karma and nuyen log and every Magic Type go out and come back (LIVE-CHECKS.md §219)', async ({ janitor }) => {
    test.setTimeout(400_000);
    const gm = janitor.page, all = () => gm.evaluate(() => game.actors.map(a => a.id)), had = await all();
    try {
      const { id } = await runImport(gm, EXPORT), st = v => ({ base: v, value: v });
      await gm.evaluate(async ({ id, rows }) => { for (const [name, vehicleType, driver, attributes] of rows) await Actor.create({ name, type: 'vehicle', system: { vehicleType, driverActorId: driver ? id : '', seating: 2, cost: 12000, attributes } });
        const a = game.actors.get(id); await a.update({ 'system.totalKarma': a.system.totalKarma + 5 }, { ledgerReason: 'The Renraku run' }); await a.update({ 'system.nuyen': a.system.nuyen + 7500 }, { ledgerReason: 'Paid by the Johnson' }); await a.update({ 'system.nuyen': a.system.nuyen - 500 }, { ledgerReason: 'Bribes' }); },
      { id, rows: [['__TEST Out Car', 'car', 1], ['__TEST Out Bike', 'motorcycle', 1], ['__TEST Out Boat', 'boat', 1], ['__TEST Out Drone', 'drone', 1], ['__TEST Not Mine', 'car', 0]].map(([n, t, d], i) => [n, t, d, { handling: st(3 + i), handlingOffRoad: st(5), speed: st(100 + i), accel: st(8), body: st(3), armor: st(2) }]) });
      const out = i => gm.evaluate(async i => { const a = game.actors.get(i); const { NullsheenExport } = await import('/systems/The2ndChumming3e/scripts/data/nullsheen-export.mjs'); return NullsheenExport.build(a, { table: game.sr3e.SR3E.racialModifiers, vehicles: game.sr3e.NullsheenVehicles.linked(game.actors, a, game.sr3e.isLiveActor) }).json; }, i);
      const json = await out(id), nuyen = await gm.evaluate(i => game.actors.get(i).system.nuyen, id), total = await gm.evaluate(i => game.actors.get(i).system.totalKarma, id);
      console.log('LOG', JSON.stringify(json.log)); console.log('CARS', JSON.stringify(json.vehicles.map(v => [v.name ?? v.Name, v.Category, v.Seating])), JSON.stringify(json.drones.map(v => [v.name ?? v.Name, v.Category])));
      expect(json.vehicles.map(v => v.name ?? v.Name)).toEqual(['__TEST Out Car', '__TEST Out Bike', '__TEST Out Boat']); expect(json.vehicles[1].Seating).toMatch(/m$/); expect(json.vehicles.every(v => v.Category)).toBe(true); expect(json.drones).toHaveLength(1); expect(json.drones[0].Category ?? '').toBe('');
      expect(json.log.map(l => l.Notes)).toEqual(expect.arrayContaining(['The Renraku run', 'Paid by the Johnson', 'Bribes'])); expect(json.log.every(l => typeof l.Amount === 'string' && l.Date)).toBe(true);
      expect(json.log.filter(l => l.Type === 'addKarma').reduce((s, l) => s + Number(l.Amount), 0)).toBe(total); expect(json.cash + json.chargenCash).toBe(nuyen);

      const before = await all(), back = await runImport(gm, { ...json, street_name: '__TEST Came Back' });
      const got = await gm.evaluate(({ h, id }) => ({ v: game.actors.filter(a => a.type === 'vehicle' && !h.includes(a.id)).map(a => [a.name, a.system.vehicleType, a.system.driverActorId === id, a.system.seating, a.system.cost, a.system.attributes.handling.value, a.system.attributes.speed.value, a.system.attributes.body.value, a.system.attributes.armor.value]), led: game.sr3e.Ledger.of(game.actors.get(id).system).map(e => [e.kind, e.to, e.reason]), now: [game.actors.get(id).system.totalKarma, game.actors.get(id).system.nuyen] }), { h: before, id: back.id });
      console.log('BACK', JSON.stringify(got)); expect(got.v).toEqual([['Car', 'car', 3], ['Bike', 'motorcycle', 4], ['Boat', 'boat', 5], ['Drone', 'drone', 6]].map(([n, t, h], i) => [`__TEST Out ${n}`, t, true, 2, 12000, h, 100 + i, 3, 2]));
      expect(got.led.filter(l => l[0] === 'total').at(-1)[1]).toBe(got.now[0]); expect(got.led.filter(l => l[0] === 'nuyen').at(-1)[1]).toBe(got.now[1]); expect(got.led.map(l => l[2])).toContain('The Renraku run');

      for (const [magicType, magicTradition, extra, choice] of [['Full Magician', 'Hermetic', {}, 'Full Magician'], ['Full Magician', 'Shamanic', { totem: 'Raven' }, 'Full Magician'], ['Adept', '', {}, 'Physical Adept'], ['Shamanist', 'Shamanic', { totem: 'Raven' }, 'Aspected'], ['Elementalist', 'Hermetic', { magicElement: 'Fire' }, 'Aspected'], ['Sorcerer', 'Hermetic', {}, 'Aspected'], ['Conjurer', 'Hermetic', {}, 'Aspected']]) {
        await gm.evaluate(({ i, u }) => game.actors.get(i).update({ system: u }), { i: id, u: { magicType, magicTradition, ...extra } });
        const j = await out(id); expect(j.magicalChoice, magicType).toBe(choice); const r = await runImport(gm, { ...j, vehicles: [], drones: [], street_name: '__TEST Magic Back' });
        const m = i => gm.evaluate(({ i, k }) => Object.fromEntries(['magicType', 'magicTradition', ...k].map(x => [x, game.actors.get(i).system[x]])), { i, k: Object.keys(extra) }); console.log('MAGIC', JSON.stringify([await m(id), await m(r.id), j.magicalTradition?.name]));
        const a = await m(id), b = await m(r.id); if (!magicTradition) delete a.magicTradition; expect(b).toMatchObject(a);
      }
    } finally { await deleteActors(gm, (await all()).filter(i => !had.includes(i))); made = []; }
  });

  test('the troll of 2026-09-11, straight from the generator: racial modifiers, and Active Skills filed as Active (SR3 p.56)', async ({ janitor }) => {
    const gm = janitor.page, troll = JSON.parse(readFileSync(new URL('../fixtures/troll-export.json', import.meta.url), 'utf8'));
    const { id, notes } = await runImport(gm, { ...troll, street_name: '__TEST Troll' });
    const r = await gm.evaluate(i => { const a = game.actors.get(i), s = a.system; a.sheet.render({ force: true }); return { meta: s.metatype, at: ['body', 'quickness', 'strength', 'charisma', 'intelligence', 'willpower'].map(k => s.attributes[k].base), skills: a.items.filter(x => x.type === 'skill').map(x => [x.name, x.system.category]), types: a.items.map(x => x.type) }; }, id);
    console.log('ZTROLL', JSON.stringify(r), notes.join(' / ').slice(0, 600)); expect(r.meta).toBe('troll'); expect(r.at).toEqual([10, 4, 8, 0, 1, 2]);
    expect(r.skills.length).toBeGreaterThan(0); await expect.poll(() => gm.evaluate(i => /troll/i.test(game.actors.get(i).sheet.element?.innerHTML ?? ''), id)).toBe(true);
  });

  test('the generator\'s own Magic choices: a Physical Adept, a Shamanist and a Sorcerer are not Full Magicians', async ({ janitor }) => {
    const gm = janitor.page;
    for (const [over, want] of [[{ magicalChoice: 'Physical Adept', magicalTradition: false }, 'Adept'], [{ magicalChoice: 'Aspected', magicalTradition: { name: 'Shamanist' } }, 'Shamanist'], [{ magicalChoice: 'Aspected', magicalTradition: { name: 'Sorcerer' } }, 'Sorcerer'], [{ magicalChoice: 'Full Magician', magicalTradition: { name: 'Hermetic' } }, 'Full Magician']]) {
      const { id } = await runImport(gm, { ...EXPORT, magical: want !== 'Adept', adept: want === 'Adept', ...over }); expect(await gm.evaluate(i => game.actors.get(i).system.magicType, id)).toBe(want);
    }
  });

  test('the whole world update repairs an old import: ware, power and spell; a GM\'s own number stays', async ({ janitor }) => {
    const gm = janitor.page, { id } = await runImport(gm, { ...EXPORT, cyberware: [{ Name: 'Wired Reflexes 2', EssCost: '3', Cost: '165000', Mods: '+4RCT,+2INI', Grade: 'Standard' }] });
    const r = await gm.evaluate(async i => {
      const a = game.actors.get(i), pw = a.items.find(x => x.name.startsWith('Imp. Reflexes')), sp = a.items.find(x => x.name === 'Fireball'), KEYS = ['bonusRea', 'bonusInitDice', 'bonusBod', 'bonusQui', 'bonusStr', 'bonusInt', 'bonusWil', 'bonusCha'];
      const bonuses = x => Object.fromEntries(KEYS.map(k => [k, x.system[k] ?? 0])), ware = a.items.filter(x => x.type === 'cyberware' && Object.values(bonuses(x)).some(Boolean));
      const [own] = await a.createEmbeddedDocuments('Item', [{ ...pw.toObject(), system: { ...pw.toObject().system, bonusRea: 1, bonusInitDice: 0 } }]);
      const was = [pw, ...ware].map(bonuses); for (const x of [pw, ...ware]) await x.update({ system: Object.fromEntries(KEYS.map(k => [k, 0])) }); await sp.update({ 'system.category': 'Combat' });
      const zero = [pw, ...ware].map(bonuses); await game.sr3e.SR3EMigrations.force(); return { names: ware.map(x => x.name), was, zero, now: [pw, ...ware].map(bonuses), cat: sp.system.category, own: [own.system.bonusRea, own.system.bonusInitDice] };
    }, id);
    console.log('ZREPAIR', JSON.stringify(r)); expect(r.names).toEqual(['Wired Reflexes 2']); expect(r.now).toEqual(r.was); expect(r.zero).not.toEqual(r.was); expect(r.cat).toBe('Elemental'); expect(r.own, 'typed by the GM').toEqual([1, 0]);
  });

  test('a character imported before the fix is repaired, a GM\'s own numbers are not', async ({ janitor }) => {
    const gm = janitor.page;
    const { id } = await runImport(gm, EXPORT);
    const got = await gm.evaluate(async i => {
      const { NullsheenChargen } = await import('/systems/The2ndChumming3e/scripts/data/nullsheen-chargen.mjs');
      const a = game.actors.get(i), pw = a.items.find(x => x.name.startsWith('Imp. Reflexes')), sp = a.items.find(x => x.name === 'Fireball');
      await pw.update({ 'system.bonusRea': 0, 'system.bonusInitDice': 0 });
      await sp.update({ 'system.category': 'Combat' });
      const broken = a.system.derived.initiativeDice;
      for (const it of [pw, sp]) await it.update(NullsheenChargen.repairItem(it));
      const fixed = [a.system.derived.initiativeDice, sp.system.category];
      const again = [pw, sp].map(it => NullsheenChargen.repairItem(it));
      await pw.update({ 'system.bonusRea': 1 });
      return { broken, fixed, again, own: NullsheenChargen.repairItem(pw) };
    }, id);
    expect(got).toEqual({ broken: 1, fixed: [3, 'Elemental'], again: [null, null], own: null });
  });
});
