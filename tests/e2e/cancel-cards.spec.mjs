/**
 * A card button whose window is closed works again (LIVE-CHECKS.md §238). Until 2026-12-24 a Knockdown Test, Spell Defense, aura reading, defaulted
 * healing, crash or driving button went dead for good, and closing the Full Defense Dodge gave the dodge up. Each button is posted with the
 * payload its own card carries, pressed, its window closed with ✕, pressed again, and then rolled.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const HERO = '__TEST Hero', FOE = '__TEST Foe', CAR = '__TEST Car';

test.describe('Cancel on a chat card', () => {
  test.describe.configure({ timeout: 300_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    const make = async o => { const a = await createTestActor(gm, o); created.push(a.id); return a; };
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 5 }, charisma: { base: 5 }, intelligence: { base: 6 }, willpower: { base: 6 }, magic: { base: 6 } };
    const hero = await make({ name: HERO, ownerUserName: 'Player2', x: 1400, y: 1700, system: { attributes, magicType: 'Full Magician', spellDefensePool: 3 },
      items: [{ name: 'Aura Reading', type: 'skill', system: { rating: 4, linkedAttribute: 'intelligence' } }, { name: 'Sorcery', type: 'skill', system: { rating: 6, linkedAttribute: 'willpower' } }, { name: 'Car', type: 'skill', system: { rating: 4, linkedAttribute: 'reaction' } }, { name: 'Test Datajack', type: 'cyberware', system: { essence: 0.2 } }] });
    await make({ name: FOE, type: 'npc', x: 1500, y: 1700, system: { attributes } });
    const st = v => ({ base: v, value: v });
    await make({ name: CAR, type: 'vehicle', ownerUserName: 'Player2', withToken: false, system: { vehicleType: 'car', driverActorId: hero.id, attributes: { handling: st(4), speed: st(100), accel: st(8), body: st(3), armor: st(0) } } });
    await gm.evaluate(n => game.actors.getName(n).update({ 'system.spellDefensePool': 3 }), HERO);
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page); await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  /** Post the card, press → ✕ → press → ✕ → press → default button. Returns what was seen each time. */
  const walk = (page, { cls, payload = null, data = {}, wrap = '', shift = false, roll = true }) => page.evaluate(async ({ cls, payload, data, wrap, shift, roll, HERO, FOE, CAR }) => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), D = foundry.applications.api.DialogV2;
    const until = async (f, ms = 6000) => { for (let t = 0; t < ms; t += 50) { const v = f(); if (v) return v; await wait(50); } return null; };
    const ids = { HERO: game.actors.getName(HERO).id, FOE: game.actors.getName(FOE).id, CAR: game.actors.getName(CAR).id };
    const fill = s => s.replace(/"(HERO|FOE|CAR)"/g, (_, k) => `"${ids[k]}"`);
    const el = document.createElement('div'); el.innerHTML = `<div class="sr-roll-card sr-soak-card"><div class="sr-roll-header">__TEST card</div>${wrap}<button class="${cls}">Press __TEST</button></div>`;
    const b = el.querySelector('button'); if (payload) b.dataset.payload = fill(JSON.stringify(payload)); for (const [k, v] of Object.entries(data)) b.dataset[k] = ids[v] ?? v;
    const msg = await ChatMessage.create({ content: el.innerHTML });
    const btn = () => document.querySelector(`#chat .message[data-message-id="${msg.id}"] .${cls}, .chat-log .message[data-message-id="${msg.id}"] .${cls}`);
    const dlg = () => [...foundry.applications.instances.values()].find(a => a instanceof D && a.rendered && a.element?.isConnected);
    const strip = o => JSON.stringify(o, (k, v) => (k === '_stats' ? undefined : v)), snap = () => strip(Object.values(ids).map(i => game.actors.get(i).toObject()));
    const out = { opened: [], label: [], enabled: [], steps: [], posted: [], same: [] }, before = snap(), count = game.messages.size;
    await until(btn);
    for (let k = 0; k < (roll ? 3 : 2); k++) {
      btn().dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey: shift }));
      const d = await until(dlg); out.opened.push(!!d); if (!d) break;
      if (k === 2) { (d.element.querySelector('footer button[autofocus], .form-footer button[autofocus]') ?? d.element.querySelector('footer button, .form-footer button')).click(); await until(() => game.messages.size > count); await wait(1200); }
      else { await d.close(); await wait(700); }
      out.label.push(btn()?.textContent.trim()); out.enabled.push(!btn()?.disabled); out.posted.push(game.messages.size - count);
      out.steps.push(Object.keys(game.messages.get(msg.id).getFlag('The2ndChumming3e', 'acted') ?? {}).length); if (k < 2) out.same.push(snap() === before);
    }
    for (const a of foundry.applications.instances.values()) if (a instanceof D) a.close();
    return out;
  }, { cls, payload, data, wrap, shift, roll, HERO, FOE, CAR });

  const check = (r, name, { rolls = true, step = false } = {}) => {
    expect(r.opened, `${name}: the window opens every time`).toEqual(rolls ? [true, true, true] : [true, true]);
    expect(r.label.slice(0, 2), `${name}: keeps its label`).toEqual(['Press __TEST', 'Press __TEST']);
    expect(r.enabled.slice(0, 2), `${name}: works again`).toEqual([true, true]);
    expect(r.posted.slice(0, 2), `${name}: nothing posted`).toEqual([0, 0]);
    expect(r.steps.slice(0, 2), `${name}: not marked done`).toEqual([0, 0]);
    expect(r.same, `${name}: nobody changed`).toEqual([true, true]);
    if (rolls) { expect(r.posted[2], `${name}: rolled`).toBeGreaterThan(0); expect(r.enabled[2], `${name}: once`).toBe(false); if (step) expect(r.steps[2], `${name}: the step is done`).toBeGreaterThan(0); }
  };

  test('knockdown, aura, healing, crash and driving', async ({ player2 }) => {
    const page = player2.page;
    check(await walk(page, { cls: 'sr-knockdown-btn', payload: { actorId: 'HERO', targetActorId: 'HERO', level: 'M', power: 6 } }), 'Knockdown', { step: true });
    check(await walk(page, { cls: 'sr-aura-reading-btn', payload: { actorId: 'HERO', originalSuccesses: 2 } }), 'Aura reading');
    check(await walk(page, { cls: 'sr-heal-roll-btn', payload: { rollerId: 'HERO', patientId: 'FOE', kind: 'x', pool: 0, tn: 4, defaulting: true, skillName: 'Biotech', linkedAttr: 'intelligence', label: '__TEST heal' } }), 'Healing by default');
    check(await walk(page, { cls: 'sr-side-drive-btn', data: { vehicleId: 'CAR', deciderId: 'HERO', added: '2' } }), 'Driving Test');
    check(await walk(page, { cls: 'sr-crash-open-btn', data: { vehicleId: 'CAR' }, roll: false }), 'Crash', { rolls: false });
  });
  test('Full Defense dodge, Spell Defense, physical dice, and the GM\'s Stress', async ({ janitor, player2 }) => {
    const page = player2.page;
    check(await walk(page, { cls: 'sr-fd-dodge-btn', payload: { actorId: 'HERO', defenderActorId: 'HERO', attackerActorId: 'FOE', net: 2, defTN: 4 }, roll: false }), 'Full Defense dodge', { rolls: false });
    check(await walk(page, { cls: 'sr-spell-defense-btn', payload: { defenderActorId: 'HERO', currentSuccesses: 3, force: 4, sc: { spellName: '__TEST Bolt', force: 4, casterActorId: 'FOE' } }, roll: false }), 'Spell Defense', { rolls: false });
    check(await walk(page, { cls: 'sr-soak-roll-btn', shift: true, roll: false, payload: { actorId: 'HERO', targetActorId: 'HERO', stagedPower: 6, stagedLevel: 'M' }, wrap: '<input class="sr-soak-body" value="5"><input class="sr-soak-cp" value="2"><input class="sr-soak-tn" value="5">' }), 'Soak, physical dice', { rolls: false });
    check(await walk(page, { cls: 'sr-drain-roll-btn', shift: true, roll: false, payload: { actorId: 'HERO', spellName: '__TEST Bolt', category: 'Combat' }, wrap: '<input class="sr-drain-pool" value="6"><input class="sr-drain-spell-pool" value="2"><input class="sr-drain-tn" value="3">' }), 'Drain, physical dice', { rolls: false });
    check(await walk(janitor.page, { cls: 'sr-stress-apply-btn', payload: { actorId: 'HERO', target: '' }, roll: false }), 'Apply Stress', { rolls: false });
  });
});
