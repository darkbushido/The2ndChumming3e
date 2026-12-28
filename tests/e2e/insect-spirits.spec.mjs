/**
 * 🐛 Insect spirits — LIVE-CHECKS.md §180, the TODO 312 walk and the Queen's Mental Flaws (MitS pp.127-137): Potency, the Summon window's notes and
 * warnings, true-forms and flesh-forms against the Insect Spirit Table, the hive window, a Queen's fall, the Mosquito, the Mantid, and a reload.
 * The dice are forced; the Drain is not rolled.
 */
import { test, expect } from './fixtures.mjs';
import { CHAT_LOG, createTestActor, deleteActors, sweepTestActors, clearChatAll, closeDialogs } from './foundry.mjs';

const WASP = '__TEST Insect Wasp', BEETLE = '__TEST Insect Beetle', BEAR = '__TEST Insect Bear', HOST = '__TEST Insect Host', TOUGH = '__TEST Insect Tough Host';
const flat = s => s.replace(/\s+/g, ' ').trim();
const press = loc => loc.evaluate(e => e.click());
const titled = (page, re) => page.locator('.application.dialog, dialog[open]').filter({ has: page.locator('.window-title', { hasText: re }) }).last();
const sk = (name, rating) => ({ name, type: 'skill', system: { rating, category: 'Magical skills', linkedAttribute: 'willpower' } });
/** Success dice of the Conjuring Test from `faces`; the transformation and Force Tests (rollSuccesses) from `tests`. */
const force = (page, faces, tests = []) => page.evaluate(({ f, t }) => { window.__faces = f; window.__tests = t; if (window.__random) return;
  window.__random = Math.random; Math.random = function () { return window.__faces?.length && (new Error().stack ?? '').includes('_rollWave') ? (window.__faces.shift() - 1) / 6 + 0.01 : window.__random.call(Math); };
  const D = CONFIG.Dice; window.__uniform = D.randomUniform; D.randomUniform = function () { return window.__tests?.length && (new Error().stack ?? '').includes('rollSuccesses') ? (window.__tests.shift() - 1) / 6 + 0.01 : window.__uniform.call(D); }; }, { f: faces, t: tests });

test.describe('insect spirits', () => {
  test.describe.configure({ timeout: 480_000 });
  let created = [];
  test.beforeEach(async ({ janitor, player2 }) => { for (const p of [janitor.page, player2.page]) p.setDefaultTimeout(20_000); await closeDialogs(player2.page, janitor.page); await clearChatAll(janitor.page); await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor, player2 }) => {
    for (const p of [janitor.page, player2.page]) await p.evaluate(() => { if (window.__random) Math.random = window.__random; if (window.__uniform) CONFIG.Dice.randomUniform = window.__uniform; for (const k of ['__random', '__uniform', '__faces', '__tests']) delete window[k]; }).catch(() => {});
    await closeDialogs(player2.page, janitor.page);
    const spirits = await janitor.page.evaluate(ids => game.actors.filter(a => ids.includes(a.flags?.The2ndChumming3e?.conjurerId)).map(a => a.id), created).catch(() => []);
    await deleteActors(janitor.page, [...spirits, ...created]); await sweepTestActors(janitor.page); await clearChatAll(janitor.page);
  });

  const attrs = (b, q, s, c, i, w, m = 0) => ({ body: { base: b }, quickness: { base: q }, strength: { base: s }, charisma: { base: c }, intelligence: { base: i }, willpower: { base: w }, ...(m ? { magic: { base: m } } : {}) });
  const make = async (gm, o) => { const a = await createTestActor(gm, { ownerUserName: 'Player2', x: 1500, y: 1500, ...o }); created.push(a.id); return a.id; };
  const shaman = (gm, name, magicTotem, { magic = 5, wil = 4, potency = 0 } = {}) => make(gm, { name, system: { attributes: attrs(4, 4, 4, 4, 4, wil, magic), magicType: 'Full Magician', magicTradition: 'Shamanic', magicTotem, insectPotency: potency }, items: [sk('Conjuring', 6), sk('Sorcery', 4), { name: 'A spirit', type: 'summoning', system: { spiritType: magicTotem === 'Bear' ? 'fire_elemental' : 'insect_wasp_female' } }] });
  const tab = (page, id) => page.evaluate(async i => { const s = game.actors.get(i).sheet; s._activeTab = 'magic'; await s.render({ force: true }); }, id);
  const click = (page, id, sel) => page.evaluate(([i, s]) => game.actors.get(i).sheet.element.querySelector(s).click(), [id, sel]);
  const sys = (page, id, k) => page.evaluate(([i, k]) => foundry.utils.getProperty(game.actors.get(i), k), [id, k]);

  /** Open the Summon window on `type` at `f`; reads every line it shows. */
  const open = async (page, id, type, f, { form = null } = {}) => {
    await closeDialogs(page); await tab(page, id); await click(page, id, '[data-action="summonSpirit"]'); const w = titled(page, /Summon Spirit/); await w.waitFor();
    const set = (sel, v) => w.locator(sel).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, String(v));
    if (type) await set('#sr3e-spirit-type', type); await set('#sr3e-spirit-force', f); if (form) await set('#sr3e-insect-form-sel', form);
    const seen = await w.evaluate(e => { const o = {}; for (const k of ['note', 'hivewarn', 'warn', 'form', 'skillrow', 'hostrow', 'queenrow']) { const x = e.querySelector(`#sr3e-insect-${k}`); o[k] = x.style.display === 'none' ? '' : x.textContent.replace(/\s+/g, ' ').trim(); }
      o.drain = e.querySelector('#sr3e-drain-preview').textContent; o.phys = e.querySelector('#sr3e-phys-warn').style.display !== 'none'; o.types = [...e.querySelectorAll('#sr3e-spirit-type option')].map(x => x.value).filter(v => v.startsWith('insect_')); o.type = e.querySelector('#sr3e-spirit-type').value;
      o.trueOff = e.querySelector('#sr3e-insect-form-sel option[value="true"]').disabled; return o; });
    return { w, set, seen };
  };
  /** Summon it all the way: the window, the Conjuring Test (every die a 5), Confirm; what stands there and what the card says. */
  const summon = async (gm, page, id, type, f, { form = null, host = null, skill = null, queen = false, tests = [] } = {}) => {
    await clearChatAll(gm); const o = await open(page, id, type, f, { form });
    if (host) await o.set('#sr3e-insect-host-sel', host); if (skill) await o.set('#sr3e-insect-skill', skill); if (queen) await o.w.locator('#sr3e-insect-queen').check();
    const had = await gm.evaluate(() => game.actors.map(a => a.id)); await force(page, Array(6).fill(5), tests); await press(o.w.locator('button[data-action="confirm"]'));
    const b = page.locator(`${CHAT_LOG} .sr-summon-confirm-btn`).last(); await b.waitFor({ state: 'attached' }); const roll = flat(await page.locator(`${CHAT_LOG} .message`).filter({ has: page.locator('.sr-summon-confirm-btn') }).last().evaluate(e => e.textContent));
    const drain = await page.evaluate(() => { const x = [...document.querySelectorAll('#chat [data-payload]')].map(e => { try { return JSON.parse(e.dataset.payload); } catch { return {}; } }).find(p => p.drainTNOverride != null); return x ? [x.drainTNOverride, x.drainLevel, x.drainIsPhysical] : null; });
    await press(b); const m = page.locator(`${CHAT_LOG} .message`, { hasText: /successfully summoned/ }).last(); await m.waitFor({ state: 'attached' });
    const s = await gm.evaluate(had => { const a = game.actors.find(x => !had.includes(x.id)), v = k => a.system.attributes[k].value ?? a.system.attributes[k].base, fl = a.flags.The2ndChumming3e;
      return { id: a.id, name: a.name, img: a.img, bqsr: ['body', 'quickness', 'strength', 'reaction'].map(v), mind: ['charisma', 'intelligence', 'willpower', 'essence', 'magic'].map(v), pool: a.system.karmaPool, powers: fl.powers, skills: a.items.filter(i => i.type === 'skill').map(i => [i.name, i.system.rating]), fl }; }, had);
    created.push(s.id); await gm.evaluate(([i, n]) => game.actors.get(i).update({ name: `__TEST ${n}` }), [s.id, s.name]);
    return { ...s, seen: o.seen, roll, drain, card: flat(await m.evaluate(e => e.textContent)) };
  };
  /** A spirit already standing there, made as the summoning makes it. */
  const standing = async (gm, id, type, f, over = {}) => { const s = await gm.evaluate(async ([i, t, f, o]) => { const S = game.sr3e.SR3ESpiritSummoning, a = await S._createSpiritActor(game.actors.get(i), S.TYPES[t], f, 2); await a.update({ name: `__TEST ${a.name}`, ...o }); return a.id; }, [id, type, f, over]); created.push(s); return s; };

  test('Potency, true-forms, a worker, an Ant Queen and a Beetle Mother (MitS pp.127-137)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const wasp = await shaman(gm, WASP, 'Wasp');
    await tab(page, wasp); await click(page, wasp, '[data-sr-init="insectPotencyRoll"]'); const m = page.locator(`${CHAT_LOG} .message`, { hasText: /Starting insect Potency/ }).last(); await m.waitFor({ state: 'attached' }); const said = flat(await m.evaluate(e => e.textContent)); console.log('POTENCY', said);
    await expect.poll(() => sys(gm, wasp, 'system.insectPotency')).toBe(+/= (\d)/.exec(said)[1]);
    await page.evaluate(i => { const e = game.actors.get(i).sheet.element.querySelector('input[data-sr-init="insectPotency"]'); e.value = 2; e.dispatchEvent(new Event('change', { bubbles: true })); }, wasp); await expect.poll(() => sys(gm, wasp, 'system.insectPotency')).toBe(2);

    let s = await summon(gm, page, wasp, 'insect_wasp_female', 4); console.log('WASP', JSON.stringify([s.bqsr, s.mind, s.pool, s.powers, s.img, s.drain])); expect(s.seen.types.length).toBeGreaterThan(15);
    expect([s.bqsr, s.mind, s.pool]).toEqual([[5, 8, 8, 8], [4, 4, 4, 4, 4], 2]); expect(s.powers.join()).toMatch(/Smell.*Materialization.*Paralyzing Touch.*Venom.*Sight.*Insecticides/); expect(s.card).toMatch(/4 weeks/);
    s = await summon(gm, page, wasp, 'insect_ant_soldier', 5); expect([s.bqsr, s.seen.hivewarn]).toEqual([[6, 9, 9, 10], '']); expect(s.card).toMatch(/5 weeks/);
    s = await summon(gm, page, wasp, 'insect_ant_worker', 4, { skill: 'Build/Repair' }); console.log('WORKER', s.card); expect(s.seen.skillrow).toMatch(/Worker's skill/); expect(s.skills).toEqual([['Build/Repair', 4]]); expect(s.pool).toBe(2); expect(s.card).toMatch(/4 weeks/); expect(s.card).toMatch(/Skill — A worker has one/);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.insectPotency': 0 }), wasp); await expect.poll(() => sys(page, wasp, 'system.insectPotency')).toBe(0);
    let o = await open(page, wasp, 'insect_ant_worker', 4); console.log('LIMIT', o.seen.hivewarn); expect(o.seen.hivewarn).toMatch(/Potency x 10 = 0/); expect(await o.w.locator('button[data-action="confirm"]').isEnabled()).toBe(true);

    o = await open(page, wasp, 'insect_ant_queen', 5); console.log('QUEENWINDOW', JSON.stringify(o.seen)); expect(o.seen.note).toMatch(/great form.*Invoke/); expect(o.seen.note).toMatch(/Always a true-form/); expect([o.seen.form, o.seen.hostrow]).toEqual(['', '']); expect(o.seen.hivewarn).toMatch(/Invoking/);
    s = await summon(gm, page, wasp, 'insect_ant_queen', 5); console.log('QUEEN', JSON.stringify([s.bqsr, s.pool, s.powers]), s.card); expect([s.bqsr, s.pool]).toEqual([[10, 11, 11, 15], 4]); expect(s.powers.join()).toMatch(/Animal Control \(Ants\).*Compulsion.*Share Minds.*Summoning/); expect(s.card).toMatch(/Compulsion — Pheromones/); expect(s.card).toMatch(/Share Minds — /);
    o = await open(page, wasp, 'insect_ant_queen', 5); expect(o.seen.hivewarn).toMatch(/only summon one Queen/);

    const beetle = await shaman(gm, BEETLE, 'Beetle', { potency: 1 }); o = await open(page, beetle, 'insect_beetle_mother', 5); console.log('MOTHERWINDOW', JSON.stringify(o.seen)); expect(o.seen.drain).toMatch(/Physical \(TN 8, Force 5 counted as 8\)/); expect(o.seen.phys).toBe(true);
    s = await summon(gm, page, beetle, 'insect_beetle_mother', 5); console.log('MOTHER', JSON.stringify([s.bqsr, s.pool, s.drain]), s.card); expect(s.drain).toEqual([8, expect.stringMatching(/S|D/), true]); expect(s.card).toMatch(/10 days/); expect(s.pool).toBe(4);
    for (const t of ['insect_mosquito_male', 'insect_roach_male']) { s = await summon(gm, page, beetle, t, 3); expect(s.card, t).toMatch(/10 days/); }

    await page.reload(); await page.waitForFunction(() => globalThis.game?.ready === true, null, { timeout: 90_000 });
    const kept = await page.evaluate(i => { const f = game.actors.get(i).flags.The2ndChumming3e; return [f.incubation, f.incubatingUntil - game.time.worldTime, f.insectType, f.insectForm]; }, s.id); expect(kept).toEqual([{ unit: 'days', amount: 10 }, 864000, 'roach', 'true']); expect(await sys(page, wasp, 'system.insectPotency')).toBe(0);
  });

  test('flesh-forms: the Transformation Table, a worker, a good merge, the female Mantid, and who may (MitS pp.127-131)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const wasp = await shaman(gm, WASP, 'Wasp', { potency: 2 });
    const host = await make(gm, { name: HOST, x: 1700, system: { attributes: attrs(5, 4, 3, 3, 3, 3), karmaPool: 3 } }), tough = await make(gm, { name: TOUGH, x: 1900, system: { attributes: attrs(4, 5, 3, 3, 3, 6), karmaPool: 5 } });
    // Willpower 3 vs TN 4, Force 4 vs TN 3: two successes to one.
    let s = await summon(gm, page, wasp, 'insect_ant_soldier', 4, { form: 'flesh', host, tests: [5, 5, 1, 4, 1, 1, 1] }); console.log('FLESH', JSON.stringify([s.name, s.bqsr, s.mind, s.pool, s.powers]), s.card); expect(s.seen.form).toMatch(/Insect form/);
    expect(s.name).toMatch(/^Ant Spirit — Soldier \(flesh\) F4/); expect([s.bqsr, s.mind, s.pool]).toEqual([[9, 8, 7, 6], [4, 4, 4, 4, 4], 1]); expect(s.powers.join()).not.toMatch(/Materialization|Insecticides/); expect(s.powers.join()).toMatch(/Reduced Senses/);
    expect(s.card).toMatch(/Host Willpower 3 dice vs TN 4: 2 · Spirit Force 4 dice vs TN 3: 1 → host net successes 1/); expect(s.card).toMatch(/human-sized version/); expect(s.card).toMatch(/4 weeks/); expect(s.card).toMatch(/does not survive/);
    expect(await gm.evaluate(i => { const a = game.actors.get(i); return [a.system.attributes.body.base, a.statuses.size]; }, host), 'the host is untouched').toEqual([5, 0]);
    // The host's death is the GM's button.
    const dies = p => p.locator(`${CHAT_LOG} .sr-insect-btn`, { hasText: /dies \(GM\)/ }).last(); await dies(page).waitFor({ state: 'attached' }); expect(await dies(page).isDisabled()).toBe(true); await press(dies(gm)); await expect.poll(() => gm.evaluate(i => game.actors.get(i).statuses.has('dead'), host)).toBe(true);

    s = await summon(gm, page, wasp, 'insect_ant_worker', 4, { form: 'flesh', host, queen: true, tests: [6, 1, 1, 1, 1, 1, 1, 1] }); console.log('FLESHWORKER', JSON.stringify([s.bqsr, s.pool]), s.card); expect(s.card).toMatch(/vs TN 6: 1 /); expect(s.bqsr.slice(0, 3)).toEqual([4, 3, 2]);
    s = await summon(gm, page, wasp, 'insect_ant_soldier', 4, { form: 'flesh', host, tests: [1, 1, 1, 5, 5, 1, 1] }); console.log('DESTROYED', JSON.stringify([s.name, s.bqsr, s.pool])); expect(s.card).toMatch(/The host is destroyed/); expect(s.name).not.toMatch(/flesh/); expect([s.bqsr, s.pool]).toEqual([[5, 8, 8, 8], 2]);
    s = await summon(gm, page, wasp, 'insect_ant_soldier', 2, { form: 'flesh', host: tough, tests: [5, 5, 5, 5, 5, 5, 1, 1] }); console.log('MERGE', JSON.stringify([s.pool, s.fl.auraMasking, s.fl.maskingRating, s.fl.transformation])); expect([s.pool, s.fl.auraMasking, s.fl.transformation]).toEqual([3, true, 'good-merge']); expect(s.fl.maskingRating).toBe(0);

    const o = await open(page, wasp, 'insect_mantid_female', 3); console.log('MANTIDWINDOW', JSON.stringify(o.seen)); expect(o.seen.trueOff).toBe(true); expect(o.seen.hostrow).toMatch(/Host body/); expect(o.seen.types).toContain('insect_firefly_female');
    s = await summon(gm, page, wasp, 'insect_mantid_female', 3, { host: tough }); console.log('MANTID', JSON.stringify([s.bqsr, s.pool, s.powers]), s.card); expect.soft([s.bqsr, s.pool]).toEqual([[7, 8, 6, 5], 4]); expect.soft(s.card).not.toMatch(/Host Willpower/); expect.soft(s.card).toMatch(/aura masking and the host's memories/); expect.soft(s.powers.filter(p => /Weakness/.test(p))).toEqual([expect.stringMatching(/Vulnerability \(Insecticides\)/)]);
    const same = await gm.evaluate(() => { const T = game.sr3e.SR3ESpiritSummoning.TYPES; return [T.insect_firefly_female, T.insect_firefly_male].map(t => { const { attack, ...x } = t.stats(4); return JSON.stringify(x); }); }); expect(same[0]).toBe(same[1]);

    // A Bear shaman: the GM is warned and may; a player is not offered them.
    const bear = await shaman(gm, BEAR, 'Bear'); expect((await open(page, bear, null, 4)).seen.types).toEqual([]); await closeDialogs(page);
    const g = await open(gm, bear, 'insect_wasp_female', 4); console.log('BEAR', g.seen.warn); expect(g.seen.warn).toMatch(/is not an insect/); expect(await g.w.locator('button[data-action="confirm"]').isEnabled()).toBe(true);
  });

  test('nests, the hive window, a Queen falls, the Mosquito and the Mantid (MitS pp.129-132)', async ({ janitor, player2 }) => {
    const gm = janitor.page, page = player2.page; const beetle = await shaman(gm, BEETLE, 'Beetle', { magic: 2, wil: 2, potency: 1 });
    for (let i = 0; i < 4; i++) await standing(gm, beetle, 'insect_beetle_male', 2); await expect.poll(() => page.evaluate(i => game.sr3e.SR3EInsectHive.spiritsOf(game.actors.get(i)).length, beetle)).toBe(4);
    let o = await open(page, beetle, 'insect_beetle_male', 2); console.log('NEST', o.seen.hivewarn); expect(o.seen.hivewarn).toMatch(/\(Magic \+ Willpower\) x Potency = 4/);
    await standing(gm, beetle, 'insect_beetle_mother', 3); await page.waitForTimeout(500); o = await open(page, beetle, 'insect_beetle_male', 2); expect(o.seen.hivewarn).toBe(''); o = await open(page, beetle, 'insect_beetle_male', 4); console.log('STRONGER', o.seen.hivewarn); expect(o.seen.hivewarn).toMatch(/her own Force \(3\)/); await closeDialogs(page);
    await tab(gm, beetle); await click(gm, beetle, '[data-sr-init="insectHive"]'); let h = titled(gm, /hive \/ nest/); await h.waitFor(); let t = flat(await h.innerText()); console.log('NESTWINDOW', t); expect(t).toMatch(/Without a Mother.*4.*invests up to 3 total Force a day.*6 days/); await closeDialogs(gm);

    const ant = await shaman(gm, WASP, 'Ant', { potency: 2 }); const q = await standing(gm, ant, 'insect_ant_queen', 5), w1 = await standing(gm, ant, 'insect_ant_worker', 3), w2 = await standing(gm, ant, 'insect_ant_soldier', 4);
    await tab(gm, ant); await click(gm, ant, '[data-sr-init="insectHive"]'); h = titled(gm, /hive \/ nest/); await h.waitFor(); t = flat(await h.innerText()); console.log('HIVEWINDOW', t); expect(t).toMatch(/Potency x 10 = 20 true-form workers and soldiers \(2 now\).*= 50 \(7 now\)/); expect(t).toMatch(/12 Force points/); expect(t).toMatch(/Spirits: 3 \(0 flesh-form\)/);
    await h.locator(`input[data-se="${q}"]`).fill('4'); await press(h.locator('button[data-action="save"]')); await expect.poll(() => sys(gm, q, 'flags.The2ndChumming3e.spiritEnergy')).toBe(4); await gm.locator(`${CHAT_LOG} .message`, { hasText: '🐛 Hive / nest' }).last().waitFor({ state: 'attached' });
    await click(gm, ant, '[data-sr-init="insectHive"]'); h = titled(gm, /hive \/ nest/); await h.waitFor(); expect(flat(await h.innerText())).toMatch(/16 Force points/);
    // Force Tests at 2 x 5 + 4 = 14: the first spirit's first die makes 6 + 6 + 3, everything else fails.
    await force(gm, [], [6, 6, 3, 1, 1, 1, 1, 1, 1, 1, 1]); await press(h.locator(`[data-fall="${q}"]`)); const fall = gm.locator(`${CHAT_LOG} .message`, { hasText: /falls/ }).last(); await fall.waitFor({ state: 'attached' }); t = flat(await fall.evaluate(e => e.textContent)); console.log('FALL', t);
    expect(t).toMatch(/is mundane for good and takes Mental Flaws worth 4 points/); expect(t).toMatch(/3 dice vs TN 14 — 1 → goes free/); expect(t).toMatch(/4 dice vs TN 14 — 0 → destroyed with her/); expect(await gm.evaluate(ids => ids.every(i => game.actors.has(i)), [q, w1, w2])).toBe(true);
    const mine = page.locator(`${CHAT_LOG} .sr-insect-btn`).last(); await mine.waitFor({ state: 'attached' }); expect(await mine.isDisabled()).toBe(true); await closeDialogs(gm);
    await press(gm.locator(`${CHAT_LOG} .sr-insect-btn`, { hasText: /free spirit/ }).last()); await expect.poll(() => gm.evaluate(i => { const f = game.actors.get(i).flags.The2ndChumming3e; return [f.free, f.spiritEnergy, f.freePowers >= 1 && f.freePowers <= 3]; }, w1)).toEqual([true, 1, true]);
    // The shaman's Mental Flaws.
    await press(gm.locator(`${CHAT_LOG} button`, { hasText: /Pick the Mental Flaws/ }).last()); const f = titled(gm, /Flaw/); await f.waitFor(); console.log('FLAWS', flat(await f.innerText()).slice(0, 700), await f.locator('input:checked').count()); expect(await f.locator('input[type="checkbox"]:checked').count()).toBeGreaterThan(0);
    await press(f.locator('.form-footer button').first()); await expect.poll(() => gm.evaluate(i => game.actors.get(i).items.filter(x => x.type === 'edge' || x.type === 'flaw' || x.type === 'quality' || x.type === 'edgeflaw').map(x => [x.name, x.system.points, x.system.source ?? x.system.origin]), ant).then(l => { const n = l.reduce((x, i) => x + i[1], 0); if (n === -4) console.log('FLAWITEMS', JSON.stringify(l)); return n; })).toBe(-4);

    await standing(gm, beetle, 'insect_mosquito_male', 4); const v = await make(gm, { name: HOST, system: { attributes: attrs(3, 3, 3, 3, 3, 3) } }); await force(gm, [], [5, 5, 5, 1, 5, 1, 1, 1]);
    await tab(gm, beetle); await click(gm, beetle, '[data-sr-init="insectMosquito"]'); let d = titled(gm, /Mosquito feeding/); await d.waitFor(); await d.locator('#mq-t').selectOption({ label: HOST }); await press(d.locator('button[data-action="ok"]'));
    const mq = gm.locator(`${CHAT_LOG} .message`, { hasText: /drinks from/ }).last(); await mq.waitFor({ state: 'attached' }); t = flat(await mq.evaluate(e => e.textContent)); console.log('MOSQUITO', t); expect(t).toMatch(/Force 4 vs TN 3: 3 · unaugmented Body 3 vs TN 4: 1 → 2 box/); expect(await sys(gm, v, 'system.wounds.physical.value')).toBe(0);
    await click(gm, beetle, '[data-sr-init="insectMantid"]'); d = titled(gm, /Mantid cycle/); await d.waitFor(); await d.locator('#mt-f').fill('6'); await d.locator('#mt-e').fill('2'); await d.locator('#mt-m').fill('3, 4, 4'); await press(d.locator('button[data-action="ok"]'));
    const mt = gm.locator(`${CHAT_LOG} .message`, { hasText: '🦗 Mantid cycle' }).last(); await mt.waitFor({ state: 'attached' }); t = flat(await mt.evaluate(e => e.textContent)); console.log('MANTIDCYCLE', t); expect(t).toMatch(/consumes 8 over 11 hours/); expect(t).toMatch(/16 total Force/); expect(t).toMatch(/3 → 0, 4 → 0, 4 → 3/); await gm.locator(`${CHAT_LOG} .message`, { hasText: /Mantid interval: 2D6/ }).last().waitFor({ state: 'attached' });
  });
});
