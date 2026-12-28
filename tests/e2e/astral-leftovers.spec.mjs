/**
 * Leftovers of LIVE-CHECKS.md §173 (a spirit attacker, a stacked focus, the loss that outlasts a fight, Magic 0), §163 (the bonder's Spell Defense
 * of a focus, SR3 p.176) and §162 (Reflecting asks for no focus dice). Player2 attacks and casts, Player3 bonds and defends, the janitor is GM.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, SYSTEM, fireAndForget, selectTarget, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, clickNewestChatButton } from './foundry.mjs';

const HERO = '__TEST Attacker', KEEPER = '__TEST Bonder', SPIRIT = '__TEST Spirit', NS = 'The2ndChumming3e';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const attributes = { body: { base: 4 }, quickness: { base: 4 }, strength: { base: 3 }, charisma: { base: 5 }, intelligence: { base: 5 }, willpower: { base: 5 }, magic: { base: 6 } };
const forceFaces = (page, faces) => page.evaluate(f => { window.__faces = [...f, ...Array(60).fill(1)]; if (!window.__random) { window.__random = Math.random;
  Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); }; } }, faces);
const skill = (name, rating) => ({ name, type: 'skill', system: { rating, linkedAttribute: 'willpower' } });
const focus = (name, focusKind, focusForce, more = {}) => ({ name, type: 'gear', system: { focusKind, focusForce, focusActive: true, ...more }, flags: { [NS]: { bonded: true } } });
// The highest Force (4) is the SECOND purpose's, so "highest" and "the item's own" (2) differ.
const stacked = () => focus('Stacked Focus', 'spirit', 2, { focusFor: 'water elemental', focusStack: [{ kind: 'spelldefense', force: 4, forName: '', bonded: true }] });

test.describe('astral objects: the leftovers', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [], was = null, combatId = null;

  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [gm, player2.page, player3.page]) { p.setDefaultTimeout(20_000); await p.evaluate(() => { [...foundry.applications.instances.values()].filter(a => a.constructor.name === 'UserConfig').forEach(a => a.close()); canvas.stage.renderable = false; }); }
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = []; combatId = null;
    was = await gm.evaluate(async s => { const v = game.settings.get(s, 'gmApprovesTN'); await game.settings.set(s, 'gmApprovesTN', 'off'); return v; }, SYSTEM);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    for (const p of [player2.page, player3.page, gm]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; delete window.__random; delete window.__faces; canvas.stage.renderable = true; }).catch(() => {});
    await closeDialogs(player2.page, player3.page, gm);
    await gm.evaluate(async ({ s, v, c }) => { await game.settings.set(s, 'gmApprovesTN', v); await game.combats.get(c)?.delete(); }, { s: SYSTEM, v: was, c: combatId });
    await deleteActors(gm, created); await sweepTestActors(gm); await clearChatAll(gm);
  });

  const make = async (gm, o) => { const a = await createTestActor(gm, { system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic', astralMode: 'dual' }, ...o }); created.push(a.id); return a; };
  const hero = gm => make(gm, { name: HERO, ownerUserName: 'Player2', x: 1400, y: 1700, items: [skill('Sorcery', 12), { name: 'Manabolt', type: 'spell', system: { category: 'Combat', type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS', duration: 'Instant' } }] });
  const ward = async (gm, casterId) => { const id = await gm.evaluate(async who => (await game.sr3e.SR3EQuery.asGM('sr3e.ward.place', { casterRef: who, sceneId: game.scenes.active.id, center: { x: 1750, y: 1750 }, force: 4, wardType: 'standard', isPermanent: false, weeks: 2, areaRadius: 3 })).id, casterId); created.push(id); return id; };
  /** Declare an attack from the GM's client; the attacker's dice come first, then the object's. */
  const attack = async (gm, who, faces, open) => {
    await open(); const dlg = titled(gm, /^Attack /); await dlg.waitFor(); await dlg.locator('#wa-attacker').selectOption({ label: who }); await forceFaces(gm, faces);
    const n = await gm.evaluate(() => game.messages.size); await press(dlg.getByRole('button', { name: /declare/i }));
    await gm.waitForFunction(n => game.messages.contents.slice(n).some(m => /no pools but Karma/.test(m.content)), n);
    return { dice: faces.length + 60 - await gm.evaluate(() => window.__faces.length), text: flat(await gm.locator(CHAT_LOG).evaluate(e => e.textContent)) };
  };
  const onSheet = (page, n, sel) => page.evaluate(async ({ n, sel }) => { const a = game.actors.getName(n); a.sheet._activeTab = 'magic'; await a.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 500)); const e = a.sheet.element.querySelector(sel); if (!e) throw new Error(`no ${sel}`); e.click(); }, { n, sel });

  test('a spirit attacks a ward with its Force; the backlash takes Force, and at 0 it is disrupted (SR3 p.176)', async ({ janitor }) => {
    const gm = janitor.page;
    const h = await hero(gm), w = await ward(gm, h.id);
    const s = await make(gm, { name: SPIRIT, type: 'npc', x: 1300, y: 1700, system: { attributes: { charisma: { base: 3 } } } });
    await gm.evaluate(({ id, ns }) => game.actors.get(id).update({ [`flags.${ns}`]: { isSpirit: true, spiritTypeKey: 'water_elemental', force: 6 } }), { id: s.id, ns: NS });
    await gm.evaluate(async ({ tok, ns }) => { await canvas.scene.tokens.get(tok).actor.update({ [`flags.${ns}`]: { isSpirit: true, spiritTypeKey: 'water_elemental', force: 6 } }); }, { tok: s.tokenId, ns: NS });
    const open = () => gm.evaluate(id => { game.sr3e.SR3EWard.openAttackDialog(game.actors.get(id)); }, w);
    const force = () => gm.evaluate(tok => canvas.scene.tokens.get(tok).actor.getFlag('The2ndChumming3e', 'force'), s.tokenId);
    let r = await attack(gm, SPIRIT, [1, 1, 1, 1, 1, 1, 6, 6, 1, 1], open);   // the ward's TN is the spirit's Force, 6
    expect(r.dice, 'Force 6 + the ward\'s 4').toBe(10); expect(r.text).toMatch(/Force is reduced by 2/);
    expect(await force(), 'nothing written before the click').toBe(6);
    await press(gm.locator(`${CHAT_LOG} .sr-object-backlash-btn`).last()); await expect.poll(force).toBe(4);
    await clearChatAll(gm);
    r = await attack(gm, SPIRIT, [1, 1, 1, 1, 6, 6, 6, 6], open); expect(r.text).toMatch(/Force is reduced by 4/);
    await press(gm.locator(`${CHAT_LOG} .sr-object-backlash-btn`).last()); await expect.poll(force).toBe(0);
    await expect(gm.locator(CHAT_LOG)).toContainText(`${SPIRIT} is disrupted`);
    expect(await gm.locator(`${CHAT_LOG} .sr-magicloss-btn`).count(), 'no Magic Loss for a spirit').toBe(0);
  });

  test('a stacked focus is attacked at its highest Force; a fight ending gives no Magic back; Magic 0 is disrupted with the check (SR3 p.176)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    const h = await hero(gm);
    await make(gm, { name: KEEPER, ownerUserName: 'Player3', x: 1500, y: 1700, items: [stacked()] });
    const zap = () => onSheet(gm, KEEPER, '[data-action="focusAttack"]');
    let r = await attack(gm, HERO, [5, 5, 1, 1, 1, 1, 1, 1, 1], zap); console.log('STACKED', r.text.slice(0, 500));
    expect(r.dice, 'Charisma 5 + the highest Force, 4').toBe(9); expect(r.text).toContain('Stacked Focus [Force 4]'); expect(r.text).toMatch(/wins by 2.*Force drops by 2 \(to 2\)/);
    await expect(player3.page.locator(`${CHAT_LOG} .sr3e-focus-strike-btn`).last()).toContainText('Take 2 Force off Stacked Focus');

    // The ward-style backlash on the attacker: it outlasts a fight.
    const magic = () => gm.evaluate(id => game.actors.get(id).system.attributes.magic.value, h.id);
    await clearChatAll(gm);
    r = await attack(gm, HERO, [1, 1, 1, 1, 1, 5, 5, 1, 1], zap); await press(page.locator(`${CHAT_LOG} .sr-object-backlash-btn`).last()); await expect.poll(magic).toBe(4);
    combatId = await gm.evaluate(async tok => { const c = await Combat.create({ scene: canvas.scene.id, active: true }); await c.createEmbeddedDocuments('Combatant', [{ tokenId: tok.t, actorId: tok.a, sceneId: canvas.scene.id, initiative: 9 }]); await c.startCombat(); await c.nextRound(); return c.id; }, { t: h.tokenId, a: h.id });
    await gm.evaluate(async id => { await game.combats.get(id).delete(); }, combatId); await gm.waitForTimeout(1500);
    expect(await magic(), 'still down after the fight').toBe(4);

    // Down to 1, then one net success: Magic 0.
    await gm.evaluate(id => game.actors.get(id).setFlag('The2ndChumming3e', 'tempMagicLoss', 5), h.id); await expect.poll(magic).toBe(1);
    await clearChatAll(gm);
    r = await attack(gm, HERO, [1, 1, 1, 1, 1, 5, 1, 1, 1], zap); await press(page.locator(`${CHAT_LOG} .sr-object-backlash-btn`).last()); await expect.poll(magic).toBe(0);
    await expect(gm.locator(CHAT_LOG)).toContainText(`${HERO} is disrupted`);
    await expect(page.locator(`${CHAT_LOG} .sr-magicloss-btn`).last()).toContainText(/disrupted in astral combat/);
    await expect(page.locator(`${CHAT_LOG} .sr-magicloss-btn`).last()).toBeEnabled(); await expect(player3.page.locator(`${CHAT_LOG} .sr-magicloss-btn`).last()).toBeDisabled();
  });

  /** Player2 casts Manabolt at the bonder's stacked focus: every window on the way is confirmed. */
  const castAtFocus = async (gm, page, level) => {
    await fireAndForget(page, `await game.actors.getName('${HERO}').items.getName('Manabolt').rollSpell();`);
    const d = titled(page, /— Cast /); await d.waitFor(); await d.locator('#spell-force').fill('6'); await d.locator('#spell-damage').selectOption(level);
    await press(d.getByRole('button', { name: /^next$/i })); await selectTarget(page, 'Stacked Focus');
    const drain = page.locator(`${CHAT_LOG} .sr-drain-btn`);
    const steps = [[titled(page, /willing targets\?/i), /^cast$/i], [titled(page, /: target number/), /^cast$/i], [titled(gm, /^GM — /), /set target number/i], [titled(page, /Spell Pool/i), /confirm/i]];
    for (let i = 0; i < 100 && !(await drain.count()); i++) { for (const [w, ok] of steps) if (await w.isVisible()) { if (await w.locator('#sr-gm-tn').count()) await w.locator('#sr-gm-tn').fill('4'); await press(w.getByRole('button', { name: ok })).catch(() => {}); } await page.waitForTimeout(250); }
    await drain.last().waitFor({ state: 'attached' });
  };

  test('Manabolt at a stacked focus: it resists with its highest Force, and the bonder may defend it from anywhere (SR3 p.176)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page, p3 = player3.page;
    // The GM's window sets the cast's TN to 4 (an object's is otherwise 8 or more).
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'always'), SYSTEM);
    await hero(gm);
    await make(gm, { name: KEEPER, ownerUserName: 'Player3', x: 2100, y: 300, system: { attributes, astralMode: '' }, items: [skill('Sorcery', 6), stacked()] });
    await fireAndForget(p3, `await game.sr3e.SR3EActor.promptSpellDefenseFor(game.actors.getName('${KEEPER}'));`);
    const decl = titled(p3, /Declare Spell Defense/i); await decl.waitFor(); await decl.locator('#sd-sor').fill('4'); await press(decl.getByRole('button', { name: /^commit$/i }));
    await expect.poll(() => gm.evaluate(n => game.actors.getName(n).system.spellDefensePool, KEEPER)).toBe(4);
    await clearChatAll(gm); await forceFaces(page, Array(12).fill(5));
    await castAtFocus(gm, page, 'D');
    const sd = p3.locator(`${CHAT_LOG} .sr-spell-defense-btn`).last(); await sd.waitFor({ state: 'attached' });
    const phase = flat(await gm.locator(CHAT_LOG).evaluate(e => e.textContent)); console.log('PHASE', phase.slice(-700));
    expect(phase, 'no range, plane or subject warning').not.toMatch(/not protecting|out of range|other plane|metres away|ward between/i);
    await expect(page.locator(`${CHAT_LOG} .sr-spell-defense-btn`).last(), 'the caster is not offered it').toBeDisabled();
    await press(sd); const dice = titled(p3, /Spell Defense$/i); await dice.waitFor(); await dice.locator('#sd-dice').fill('4'); await forceFaces(p3, [6, 6, 1, 1]); await press(dice.getByRole('button', { name: /^roll$/i }));
    const pick = titled(p3, /Focus dice/i); if (await pick.waitFor({ timeout: 4000 }).then(() => true, () => false)) await press(pick.getByRole('button', { name: /^none$/i }));
    await expect(gm.locator(CHAT_LOG)).toContainText(/2 defense hits?\s*— caster successes (\d+) → (\d+)/);
    const m = flat(await gm.locator(CHAT_LOG).evaluate(e => e.textContent)).match(/caster successes (\d+) → (\d+)/); expect(Number(m[1]) - Number(m[2])).toBe(2);
    const proceed = gm.locator(`${CHAT_LOG} .sr-spell-defense-proceed-btn`); if (await proceed.count()) await clickNewestChatButton(gm, '.sr-spell-defense-proceed-btn');
    const resist = p3.locator(`${CHAT_LOG} .sr3e-focus-resist-btn`).last(); await resist.waitFor({ state: 'attached' });
    await expect(resist).toContainText(/Resists with Force \d \(SR3 p\.176\)/);   // the number on the button: the next test
    await forceFaces(p3, []); await press(resist);
    const strike = p3.locator(`${CHAT_LOG} .sr3e-focus-strike-btn`).last(); await expect(strike).toContainText(/Destroy Stacked Focus's enchantment/);
    await expect(gm.locator(`${CHAT_LOG} .message`, { hasText: /Stacked Focus resists Manabolt/ }).last()).toContainText(/4 dice vs TN 6/);
    const state = () => gm.evaluate(n => { const s = game.actors.getName(n).items.getName('Stacked Focus').system; return [s.focusForceLoss ?? 0, !!s.focusDestroyed]; }, KEEPER);
    expect(await state()).toEqual([0, false]);
    await clearChatAll(gm); await forceFaces(page, [5]); await castAtFocus(gm, page, 'M');   // one success: the code is not staged
    const go = gm.locator(`${CHAT_LOG} .sr-spell-defense-proceed-btn`); if (await go.count()) await clickNewestChatButton(gm, '.sr-spell-defense-proceed-btn');
    await resist.waitFor({ state: 'attached' }); await press(resist); await expect(strike).toContainText('Take 1 Force off Stacked Focus'); await press(strike); await expect.poll(state).toEqual([1, false]);
  });

  test('the focus\'s resist button names its highest Force, not the first purpose\'s own (SR3 p.176)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, page = player2.page;
    await gm.evaluate(s => game.settings.set(s, 'gmApprovesTN', 'always'), SYSTEM);
    await hero(gm);
    await make(gm, { name: KEEPER, ownerUserName: 'Player3', x: 2100, y: 300, items: [stacked()] });
    await forceFaces(page, [5]); await castAtFocus(gm, page, 'M');
    await expect(player3.page.locator(`${CHAT_LOG} .sr3e-focus-resist-btn`).last()).toContainText('Resists with Force 4');
  });

  test('Reflecting asks for no focus dice (TODO 419)', async ({ janitor, player2, player3 }) => {
    const gm = janitor.page, p3 = player3.page;
    await hero(gm);
    await make(gm, { name: KEEPER, ownerUserName: 'Player3', x: 1600, y: 1700, system: { attributes, initiateGrade: 2, astralMode: 'dual', metamagic: [{ key: 'reflecting' }] },
      items: [skill('Sorcery', 10), focus('Guard Torc', 'spelldefense', 3), focus('Battle Ring', 'category', 3, { focusFor: 'Combat' }), focus('Power Rod', 'power', 2)] });
    const pool = () => gm.evaluate(n => game.actors.getName(n).system.reflectingPool, KEEPER);
    await fireAndForget(p3, `await game.sr3e.SR3EActor.promptSpellDefenseFor(game.actors.getName('${KEEPER}'));`);
    const decl = titled(p3, /Declare Spell Defense/i); await decl.waitFor(); await decl.locator('#rf-sor').fill('6'); await decl.locator('.sr-target-row', { hasText: HERO }).locator('.sd-subject').check(); await press(decl.getByRole('button', { name: /^commit$/i }));
    await expect.poll(pool).toBe(6);
    await fireAndForget(gm, `await game.actors.getName('${HERO}').items.getName('Manabolt').rollSpell();`);
    const d = titled(gm, /— Cast /); await d.waitFor(); await d.locator('#spell-force').fill('4'); await forceFaces(gm, Array(12).fill(5)); await press(d.getByRole('button', { name: /^next$/i })); await selectTarget(gm, HERO);
    const sd = p3.locator(`${CHAT_LOG} .sr-spell-defense-btn`), willing = titled(gm, /willing targets\?/i), sp = titled(gm, /Spell Pool/i);
    for (let i = 0; i < 100 && !(await sd.count()); i++) { if (await willing.isVisible()) await press(willing.getByRole('button', { name: /^cast$/i })).catch(() => {}); else if (await sp.isVisible()) await press(sp.getByRole('button', { name: /confirm/i })).catch(() => {}); await gm.waitForTimeout(250); }
    await expect(sd.last()).toContainText('Reflect (6 dice'); await press(sd.last());
    const dice = titled(p3, /Spell Defense$/i); await dice.waitFor(); await press(dice.getByRole('button', { name: /^roll$/i }));
    await expect.poll(pool).toBe(0); await expect(p3.locator(CHAT_LOG)).toContainText(/reflecting hits?/);
    expect(await titled(p3, /Focus dice/i).count()).toBe(0);
    expect(await gm.evaluate(n => game.actors.getName(n).items.filter(i => (i.system.focusSpent ?? 0) > 0).length, KEEPER)).toBe(0);
  });
});
