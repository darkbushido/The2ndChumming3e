/**
 * Train first — the optional learning roll in Spend Karma (TODO 309, SR3 p.245/p.95, Shadowrun
 * Companion p.48-50), driven through the real dialogs on a GM client.
 *
 *   · The Spend Karma calculator's "Train first…" button, with a skill row picked, opens the training
 *     dialog for that row's next rating.
 *   · Core rule: an instructor's Instruction (4) successes add a DIE per two; an under-rated teacher warns.
 *   · Companion rule (world setting `trainingRule`): the days, the instructor's +1 SUCCESS per two, and
 *     the 💴 Pay button debiting nuyen after its confirm.
 *
 * Dice are pinned to 5s (Math.random and CONFIG.Dice.randomUniform) so every count is exact: a 5 hits
 * TN 4 and never explodes. Unit coverage is tests/training.test.mjs.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, fireAndForget } from './foundry.mjs';

const STUDENT = '__TEST Train Student';
const TEACHER = '__TEST Train Teacher';
const WEAK    = '__TEST Train Weak Teacher';
const pistols = rating => ({ name: 'Pistols', type: 'skill', system: { rating, linkedAttribute: 'quickness', category: 'Combat skills' } });
const instruction = { name: 'Instruction', type: 'skill', system: { rating: 4, linkedAttribute: 'charisma', category: 'Social skills' } };

/** Pin every die to 5 (ids still vary: the value drifts inside the 5 band). */
const pinFives = page => page.evaluate(() => {
  if (window.__sr3eRandom) return;
  window.__sr3eRandom = { m: Math.random, u: CONFIG.Dice.randomUniform };
  let k = 0;
  const five = () => 0.67 + ((k++ % 997) * 0.00016);
  Math.random = five; CONFIG.Dice.randomUniform = five;
});
const unpin = page => page.evaluate(() => {
  const r = window.__sr3eRandom; if (!r) return;
  Math.random = r.m; CONFIG.Dice.randomUniform = r.u; delete window.__sr3eRandom;
});

/** Open Spend Karma, pick the Pistols raise, press Train first…; returns the training dialog. */
async function trainFirst(gm) {
  await fireAndForget(gm, `const a = game.actors.getName(${JSON.stringify(STUDENT)}); await a.sheet.render(true); await a.sheet.constructor._onSpendKarmaCalculator.call(a.sheet);`);
  const calc = gm.locator('.application.dialog').filter({ has: gm.locator('input[name="karma-choice"]') }).first();
  await calc.waitFor({ state: 'visible', timeout: 20_000 });
  const cost = await calc.evaluate(d => {
    const r = [...d.querySelectorAll('input[name="karma-choice"]')].find(x => /^skill:[^:]+:rating$/.test(x.value));
    r.checked = true; return parseInt(r.dataset.cost);
  });
  await calc.getByRole('button', { name: /Train first/i }).click();
  const dlg = gm.locator('.application.dialog').filter({ has: gm.locator('#tr-teacher') }).first();
  await dlg.waitFor({ state: 'visible', timeout: 20_000 });
  return { dlg, cost };
}

/** Run `fn` under a trainingRule, putting the world's own value back in a finally. */
async function withRule(gm, value, fn) {
  const was = await gm.evaluate(() => game.settings.get('The2ndChumming3e', 'trainingRule'));
  await gm.evaluate(v => game.settings.set('The2ndChumming3e', 'trainingRule', v), value);
  try { await fn(); }
  finally { await gm.evaluate(v => game.settings.set('The2ndChumming3e', 'trainingRule', v), was); }
}

const newestTrainingCard = (gm, after) => gm.waitForFunction(prev => {
  const m = game.messages.contents.findLast(x => x.content.includes('🎓 Training'));
  return m && m.id !== prev ? { id: m.id, text: new DOMParser().parseFromString(m.content, 'text/html').body.textContent.replace(/\s+/g, ' ') } : null;
}, after, { timeout: 20_000 }).then(h => h.jsonValue());

test.describe('Train first (TODO 309)', () => {
  let created = [];
  let rule = null;

  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    created = [];
    rule = await janitor.page.evaluate(() => game.settings.get('The2ndChumming3e', 'trainingRule'));
    const s = await createTestActor(janitor.page, { name: STUDENT, withToken: false,
      system: { karma: 30, nuyen: 10000, attributes: { quickness: { base: 4 } } }, items: [pistols(1)] });
    const t = await createTestActor(janitor.page, { name: TEACHER, x: 1200, y: 1000, items: [pistols(5), instruction] });
    const w = await createTestActor(janitor.page, { name: WEAK, x: 1400, y: 1000, items: [pistols(1), instruction] });
    created.push(s.id, t.id, w.id);
    await janitor.page.evaluate(() => {
      window.__sr3eWarns = [];
      window.__sr3eWarnOrig ??= ui.notifications.warn.bind(ui.notifications);
      ui.notifications.warn = (m, o) => { window.__sr3eWarns.push(String(m)); return window.__sr3eWarnOrig(m, o); };
      window.__sr3eRolls = [];
      const A = game.sr3e.SR3EActor;
      window.__sr3eRollThen ??= A.rollThen;
      A.rollThen = function (actor, pool, tn, o) { window.__sr3eRolls.push({ pool, tn }); return window.__sr3eRollThen.call(this, actor, pool, tn, o); };
    });
    await pinFives(janitor.page);
  });

  test.afterEach(async ({ janitor }) => {
    const gm = janitor.page;
    await unpin(gm).catch(() => {});
    await gm.evaluate(async r => {
      if (window.__sr3eWarnOrig) ui.notifications.warn = window.__sr3eWarnOrig;
      if (window.__sr3eRollThen) game.sr3e.SR3EActor.rollThen = window.__sr3eRollThen;
      if (r) await game.settings.set('The2ndChumming3e', 'trainingRule', r);
      const ids = game.messages.contents.filter(m => m.content.includes('🎓 Training')).map(m => m.id);
      if (ids.length) await ChatMessage.deleteDocuments(ids);
      for (const w of foundry.applications.instances.values()) if (w.actor?.name?.startsWith('__TEST')) await w.close();
    }, rule).catch(() => {});
    await deleteActors(gm, created);
    await sweepTestActors(gm);
  });

  test('core: the skill row trains; an instructor adds dice; an under-rated one warns', async ({ janitor }) => {
    const gm = janitor.page;
    await withRule(gm, 'core', async () => {

    // ── An instructor: Instruction 4 at TN 4 → 4 successes → +2 dice (SR3 p.95) ─────────────
    let { dlg } = await trainFirst(gm);
    expect(await dlg.locator('.window-title').textContent(), 'the dialog trains the picked row toward its next rating').toMatch(/Pistols → 2/);
    expect(await dlg.locator('#tr-tn').textContent(), 'core TN is twice the rating sought (p.245)').toBe('4');
    const teacherId = await gm.evaluate(n => game.actors.getName(n).id, TEACHER);
    await dlg.locator('#tr-teacher').selectOption(teacherId);
    await dlg.getByRole('button', { name: /Roll/ }).click();
    const c1 = await newestTrainingCard(gm, null);
    expect(c1.text).toMatch(/Instruction 4 \(4\) → 4 successes → \+2 dice/);
    expect(c1.text, 'all three dice hit').toMatch(/3 successes — learned/);
    expect(await gm.evaluate(() => window.__sr3eRolls.at(-1)), 'the student rolls Pistols 1 + 2 instructor dice').toEqual({ pool: 3, tn: 4 });
    expect(await gm.evaluate(() => window.__sr3eWarns.filter(w => /instructor needs/.test(w))), 'a qualified teacher gives no warning').toEqual([]);

    // ── An under-rated teacher (Pistols 1): warned, never refused ────────────────────────
    ({ dlg } = await trainFirst(gm));
    const weakId = await gm.evaluate(n => game.actors.getName(n).id, WEAK);
    await dlg.locator('#tr-teacher').selectOption(weakId);
    await dlg.getByRole('button', { name: /Roll/ }).click();
    const c2 = await newestTrainingCard(gm, c1.id);
    const warns = await gm.evaluate(() => window.__sr3eWarns.filter(w => /instructor needs/.test(w)));
    expect(warns.some(w => /3 or higher/.test(w)), 'needs the skill at 3+').toBe(true);
    expect(warns.some(w => /at 2 or higher to teach rating 2/.test(w)), 'needs at least the rating sought').toBe(true);
    expect(c2.text, 'the lesson still rolls').toMatch(/learned/);
    expect(await gm.evaluate(n => game.actors.getName(n).system.karma, STUDENT), 'nothing is spent').toBe(30);
    });
  });

  test('Companion: days, +1 success per two, and 💴 Pay debits nuyen', async ({ janitor }) => {
    const gm = janitor.page;
    await withRule(gm, 'companion', async () => {

    const { dlg, cost } = await trainFirst(gm);
    const base = cost * 7;
    expect(await dlg.textContent(), 'base time is Karma × 7 for an Active skill (SC p.49)').toContain(`= ${base} days`);
    expect(await dlg.locator('#tr-tn').textContent(), 'Companion TN is the new rating + 2').toBe('4');
    const teacherId = await gm.evaluate(n => game.actors.getName(n).id, TEACHER);
    await dlg.locator('#tr-teacher').selectOption(teacherId);
    expect(await dlg.locator('#tr-daily').inputValue(), 'Instruction 4 = ¥100, −25 for rating 2 (SC p.50)').toBe('75');
    await dlg.getByRole('button', { name: /Roll/ }).click();

    const days = Math.ceil(base / 3);
    const fee = 75 * days;
    const card = await newestTrainingCard(gm, null);
    expect(await gm.evaluate(() => window.__sr3eRolls.at(-1)), 'no extra DICE under the Companion').toEqual({ pool: 1, tn: 4 });
    expect(card.text, '1 success + 2 from the instructor divides the base').toContain(`1 success + 2 from the instructor → ${days} days of training (base ${base}`);
    expect(card.text).toContain(`¥${fee.toLocaleString('en-US')}`);

    // ── 💴 Pay: confirm, then the nuyen goes ───────────────────────────────────────────
    await gm.evaluate(id => [...document.querySelectorAll(`#chat .message[data-message-id="${id}"] .sr-train-pay-btn`)].at(-1).click(), card.id);
    const pay = gm.locator('.application.dialog').filter({ has: gm.locator('#tp-amt') }).first();
    await pay.waitFor({ state: 'visible', timeout: 20_000 });
    expect(await pay.locator('#tp-amt').inputValue()).toBe(String(fee));
    expect(await gm.evaluate(n => game.actors.getName(n).system.nuyen, STUDENT), 'nothing charged before the confirm').toBe(10000);
    await pay.getByRole('button', { name: /^Pay$/ }).click();
    await expect.poll(() => gm.evaluate(n => game.actors.getName(n).system.nuyen, STUDENT)).toBe(10000 - fee);
    expect(await gm.evaluate(n => game.actors.getName(n).system.karma, STUDENT), 'Karma untouched').toBe(30);
    });
  });
});
