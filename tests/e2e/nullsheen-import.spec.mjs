/**
 * 📥 The Nullsheen importer in a live world — TESTING.md §236. The world's own macro is run and its box filled, as a GM does.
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
