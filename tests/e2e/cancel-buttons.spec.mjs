/**
 * Every sheet button that opens a window: open it, Cancel (or ✕), and nothing may have changed (LIVE-CHECKS.md §238). Runs inside the page, a second
 * or so a button. `deep` buttons are walked window by window with the default answers; the rest are cancelled at the first window only, because
 * answering them would buy, create or award something.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs, fireAndForget } from './foundry.mjs';

const HERO = '__TEST Hero', FOE = '__TEST Foe', CAR = '__TEST Car', VAN = '__TEST Van';
const DEEP = 'rollAttr rollSkill rollUnarmed takeAim attributeBoost applyStress woundEffects openHealing openPerception openSurprise castSeveral ritualSorcery sustainAdd commitKarmaPool controlSpirit rollAssensing rollSuccessTest rollOpenTest concealment rollResistDamage changePosition sprintRun interceptPasser rollCybercombat rollHackingAction rollDumpshock spiritUncontrolled reloadWeapon rollInitiative'.split(' ');
const FIRST = 'buyGear buildModded street spendKarmaCalculator createLinkVehicle linkArchetype meetContact correctKarmaPool deleteLedgerEntry undoKarmaSpend itemDelete browseSkills placeAdd placeDraw placesOnScene focusAdd focusBond focusAttack focusAddiction anchorLink anchorTrigger anchorOff anchorDefeated scanThreats setMatrixMode addMatrixMark setOrthoHost addOrthodoxCyberdeck addOrthodoxProgram rollOrthodoxSystemTest rollOrthodoxCybercombat rollOrthodoxManeuver cyberRemove drugRecord toggleStored equipArmor itemCreate spellDefense summonSpirit castWard rollContested'.split(' ');
const GM_ONLY = 'awardKarma handOfGod adjustFunds'.split(' ');
const CAR_DEEP = 'drivingTest crash collision droneComprehension rollWeapon mijiAttack infiltrate detectInfiltration eccmRepair reduceFootprint rollContested'.split(' ');
const CAR_FIRST = 'itemDelete addPassenger'.split(' ');

test.describe('Cancel means cancel — the sheets\' buttons', () => {
  test.describe.configure({ timeout: 420_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2, player3 }) => {
    const gm = janitor.page;
    await closeDialogs(player2.page, player3.page, gm); await clearChatAll(gm); await sweepTestActors(gm); created = [];
    const make = async o => { const a = await createTestActor(gm, o); created.push(a.id); return a; };
    const attributes = { body: { base: 5 }, quickness: { base: 6 }, strength: { base: 5 }, charisma: { base: 5 }, intelligence: { base: 6 }, willpower: { base: 6 }, magic: { base: 6 }, reaction: { base: 6 } };
    const skill = (name, rating, linkedAttribute) => ({ name, type: 'skill', system: { rating, linkedAttribute } });
    const hero = await make({ name: HERO, ownerUserName: 'Player2', x: 1400, y: 1700, system: { attributes, magicType: 'Full Magician', magicTradition: 'Hermetic', nuyen: 5000, karmaPool: 3, goodKarma: 20 },
      items: [skill('Pistols', 6, 'quickness'), skill('Sorcery', 6, 'willpower'), skill('Conjuring', 6, 'willpower'), skill('Biotech', 4, 'intelligence'), skill('Computer', 5, 'intelligence'), skill('Car', 4, 'reaction'), skill('Gunnery', 4, 'intelligence'),
        { name: 'Test Pistol', type: 'firearm', system: { category: 'HPist', damage: '9M', mode: 'SA', loadedRounds: 4, ammoMax: 10, ready: true } },
        { name: 'Test Buff', type: 'spell', system: { type: 'Mana', target: '4', drain: '(F/2)M', range: 'LOS', duration: 'Sustained', force: 4, category: 'Health' } },
        { name: 'Test Bolt', type: 'spell', system: { type: 'Mana', target: 'W', drain: '(DL+1)', range: 'LOS', duration: 'Instant', force: 4, category: 'Combat' } },
        { name: 'Test Datajack', type: 'cyberware', system: { essence: 0.2 } }, { name: 'Test Jacket', type: 'armor', system: { ballistic: 5, impact: 3 } }, { name: 'Test Rations', type: 'gear', system: { quantity: 5 } }, { name: 'Test Fixer', type: 'contact', system: { level: 1 } }] });
    await make({ name: FOE, type: 'npc', x: 1500, y: 1700, system: { attributes }, items: [skill('Unarmed Combat', 4, 'strength')] });
    const car = o => ({ vehicleType: 'car', handling: 4, speed: 100, accel: 8, signature: 3, sensor: 3, pilot: 2, attributes: { body: { base: 3, value: 3 }, armor: { base: 1, value: 1 } }, ...o });
    await make({ name: CAR, type: 'vehicle', ownerUserName: 'Player2', x: 1500, y: 1800, system: car({ driverActorId: hero.id }),
      items: [{ name: 'Test LMG', type: 'vehicleweapon', system: { category: 'LMG', damage: '7S', mode: 'BF/FA', loadedRounds: 40, ammoMax: 100 } }] });
    await make({ name: VAN, type: 'vehicle', x: 1700, y: 1800, system: car({}) });
  });
  test.afterEach(async ({ janitor, player2, player3 }) => {
    await closeDialogs(player2.page, player3.page, janitor.page); await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  /** Walk each button inside the page. Returns { met: [button: windows], bad: [what went wrong], quiet: [buttons that opened nothing] }. */
  const sweep = (page, who, deep, first) => page.evaluate(async ({ who, deep, first }) => {
    const actor = game.actors.getName(who), D = foundry.applications.api.DialogV2, wait = ms => new Promise(r => setTimeout(r, ms));
    const strip = o => JSON.parse(JSON.stringify(o, (k, v) => (k === '_stats' ? undefined : v)));
    const snap = () => { const s = canvas.scene; return foundry.utils.flattenObject({ actors: Object.fromEntries(game.actors.filter(a => a.name.startsWith('__TEST')).map(a => [a.name, strip(a.toObject())])),
      chat: game.messages.size, world: game.actors.size, map: [s.regions.size, s.drawings.size, s.tiles.size, s.lights.size, s.tokens.size].join() }); };
    const diff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map(k => `${k}: ${JSON.stringify(a[k])} → ${JSON.stringify(b[k])}`.slice(0, 160)).slice(0, 5);
    const open = () => [...foundry.applications.instances.values()].filter(a => a instanceof D && a.rendered && a.element?.isConnected);
    const out = { met: [], bad: [], quiet: [] }; let failed = '';
    const onReject = e => { failed ||= String(e.reason?.message ?? e.reason); }; window.addEventListener('unhandledrejection', onReject);
    await actor.sheet.render(true); await wait(400);
    for (const [names, limit] of [[deep, 7], [first, 1]]) for (const action of names) {
      let windows = [];
      for (let at = 1; at <= limit; at++) {
        for (const a of open()) a.close();
        await wait(60);
        const h = actor.sheet.options.actions[action], fn = h?.handler ?? h, el = actor.sheet.element.querySelector(`[data-action="${action}"]`);
        if (!fn || !el) { out.quiet.push(`${action} (no such button)`); break; }
        const before = snap(), others = new Set(foundry.applications.instances.keys()), seen = []; let over = false, cancelled = false; failed = '';
        const ev = new PointerEvent('click', { bubbles: true, cancelable: true }); Object.defineProperty(ev, 'target', { value: el }); Object.defineProperty(ev, 'currentTarget', { value: el });
        Promise.resolve().then(() => fn.call(actor.sheet, ev, el)).catch(e => { failed ||= String(e?.message ?? e); }).finally(() => { over = true; });
        for (let i = 0, idle = 0; i < 160 && idle < 40; i++) {
          await wait(50);
          const d = open().find(a => !a.__walked);
          if (d && !cancelled) { d.__walked = true; idle = 0; seen.push(d.title);
            if (seen.length < at) { (d.element.querySelector('footer button[autofocus], .form-footer button[autofocus]') ?? d.element.querySelector('footer button, .form-footer button'))?.click(); continue; }
            cancelled = true; const b = [...d.element.querySelectorAll('footer button, .form-footer button')].find(b => /^(cancel|close)$/i.test(b.dataset.action) || /cancel|close/i.test(b.textContent));
            if (b && at % 2) b.click(); else d.close(); continue; }
          if (over) { if (++idle > 5) break; } else idle++;
        }
        for (const [id, a] of foundry.applications.instances) if (!others.has(id) && !(a instanceof D) && a !== actor.sheet && a.close && a.hasFrame) { seen.push(`[${a.title}]`); await a.close(); }
        const where = `${action}, ${at % 2 ? 'Cancel' : '✕'} in ${seen.join(' → ') || 'nothing'}`;
        if (failed) out.bad.push(`${where}: threw ${failed}`);
        if (!cancelled) { if (at === 1) out.quiet.push(`${action}${seen.length ? ` ${seen.join()}` : ''}`); windows = windows.length ? windows : seen; break; }
        await wait(250); windows = seen; const d = diff(before, snap());
        if (d.length) out.bad.push(`${where}: ${d.join(' | ')}`);
        if (!over) out.bad.push(`${where}: never finished`);
        const left = open().map(a => a.title); if (left.length) out.bad.push(`${where}: opened ${left.join()} next`);
      }
      if (windows.length) out.met.push(`${action}: ${windows.join(' → ')}`);
    }
    window.removeEventListener('unhandledrejection', onReject); await actor.sheet.close(); return out;
  }, { who, deep, first });
  const report = (name, r) => { console.log(`${name}\n  ${r.met.join('\n  ')}\n  QUIET ${r.quiet.join(', ')}\n  BAD ${r.bad.join('\n  BAD ')}`); expect(r.bad).toEqual([]); expect(r.met.length).toBeGreaterThan(2); };

  test('a character, rolled buttons', async ({ player2 }) => { report('rolls', await sweep(player2.page, HERO, DEEP, [])); });
  test('a character, shopping, magic and Matrix buttons', async ({ player2 }) => { report('first windows', await sweep(player2.page, HERO, [], FIRST)); });
  test('a vehicle, and the GM\'s own buttons', async ({ janitor, player2 }) => {
    const car = await sweep(player2.page, CAR, CAR_DEEP, CAR_FIRST), gm = await sweep(janitor.page, HERO, [], GM_ONLY);
    report('vehicle and GM', { met: [...car.met, ...gm.met], quiet: [...car.quiet, ...gm.quiet], bad: [...car.bad, ...gm.bad] });
  });

  test('Esc and right-click while aiming a blast', async ({ janitor, player2 }) => {
    const page = player2.page; await page.evaluate(async n => { await game.actors.getName(n).createEmbeddedDocuments('Item', [{ name: 'Test Grenade', type: 'thrown', system: { isAoE: true, damage: '10S', blast: '-1/m', quantity: 3 } }]); await game.actors.getName(n).items.getName('Test Grenade').update({ 'system.ready': true }); }, HERO);
    for (const how of ['Escape', 'right-click']) {
      await page.evaluate(() => { window.__over = false; window.__kids = canvas.interface.children.length; });
      await fireAndForget(page, `try { await game.actors.getName('${HERO}').items.getName('Test Grenade').rollWeapon(); } finally { window.__over = true; }`);
      await page.waitForFunction(() => canvas.interface.children.length > window.__kids, null, { timeout: 10_000 });
      await page.evaluate(how => { if (how === 'Escape') window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); else canvas.app.view.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 })); }, how);
      await page.waitForFunction(() => window.__over, null, { timeout: 10_000 });
      expect(await page.evaluate(n => [canvas.interface.children.length - window.__kids, game.actors.getName(n).items.getName('Test Grenade').system.quantity, game.messages.size], HERO), how).toEqual([0, 3, 0]);
    }
    expect(await janitor.page.evaluate(() => game.messages.size)).toBe(0);
  });
});
