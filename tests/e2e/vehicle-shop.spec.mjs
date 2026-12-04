/**
 * 🛒 The Vehicle Designer as a shop — TESTING §86 (TODO 297), walked through the real window in a live world.
 *
 * `vehicle-design.spec.mjs` pins the DATA (what fits, levels, once-per-vehicle). This spec drives the WINDOW: it opens
 * `SR3EVehicleDesigner`, clicks its own buttons (step tabs, chassis and plant cards, + Add, the shelves, the switches)
 * and types into its own inputs, then reads the redrawn DOM. Clicks are dispatched in-page on the window's element —
 * the same listeners `VehicleDesignerView.wire` attached — and every redraw is waited for (the wizard element is
 * replaced on each render, so "the old one is gone" is the signal).
 *
 * What only an eye can judge (are the pictures pretty, is there a fringe) is on the maintainer's list in TESTING §86.
 * Everything is the GM's (janitor) window; a player's Create is `vehicle-design.spec.mjs`'s.
 */
/* global app, wait, root, $, $$, txt, act, set, go, tables, pickChassis, pickPlant, search, nameOf, modCard, optCard, addMod,
   addOption, chip, ev, click */   // the in-page helpers (`H`) the `vd()` bodies run with
import { test, expect } from './fixtures.mjs';
import { sweepTestActors } from './foundry.mjs';
import { SYS } from './mods.mjs';

/** In-page helpers, prepended to every `vd()` body. `app` is the designer under test (`window.__vd`). */
const H = String.raw`
const app = window.__vd;
const wait = ms => new Promise(r => setTimeout(r, ms));
const root = () => app.element;
const $ = s => root().querySelector(s);
const $$ = s => [...root().querySelectorAll(s)];
const txt = e => (e?.textContent ?? '').replace(/\s+/g, ' ').trim();
const settle = async (old) => {
  for (let i = 0; i < 100; i++) { const w = root()?.querySelector('.vd-wizard'); if (w && w !== old) break; await wait(50); }
  await wait(80);
};
const act = async fn => { const old = $('.vd-wizard'); await fn(); await settle(old); };
const find = (sel, re) => $$(sel).find(e => !re || re.test(txt(e)));
const click = async (sel, re) => { const b = find(sel, re); if (!b) throw new Error('not found: ' + sel + ' ' + re); await act(() => b.click()); return b; };
const set = async (target, v) => {
  const i = typeof target === 'string' ? $(target) : target;
  if (!i) throw new Error('no input ' + target);
  if (i.type === 'checkbox') i.checked = !!v; else i.value = v;
  await act(() => i.dispatchEvent(new Event('change', { bubbles: true })));
  return i;
};
const go = n => click('.vd-step[data-step="' + n + '"]');
const tables = await import('${SYS}vehicle-design-tables.mjs');
const pickChassis = async id => {
  const c = tables.CHASSIS.find(x => x.id === id);
  if (!c) throw new Error('no chassis ' + id);
  app.ui.drones = !!c.drone; app.ui.cat = c.category; app.step = 1;
  await act(() => app.render());
  await click('[data-chassis="' + id + '"]');
};
const pickPlant = async re => { const b = $$('[data-plant]').find(e => re.test(e.dataset.plant) || re.test(txt(e))); if (!b) throw new Error('no plant ' + re + ' in ' + $$('[data-plant]').map(e => e.dataset.plant)); await act(() => b.click()); };
const search = async q => { const s = $('.vd-search'); s.value = q; await act(() => s.dispatchEvent(new Event('change'))); };
const nameOf = c => c.querySelector('.vd-card-name');
const modCard = re => $$('.vd-mod').find(c => re.test(nameOf(c)?.title ?? '') || re.test(txt(nameOf(c))));
const optCard = re => $$('.vd-opt').find(c => re.test(txt(nameOf(c))));
const addMod = async (q, re) => { await search(q); const c = modCard(re); if (!c) throw new Error('no mod card ' + re); const b = c.querySelector('[data-add-mod]'); if (!b) throw new Error('no + Add on ' + re); await act(() => b.click()); };
const addOption = async re => { const c = optCard(re); if (!c) throw new Error('no option card ' + re); await act(() => c.querySelector('[data-add-option]').click()); };
const chip = label => { const c = $$('.vd-chip').find(x => txt(x.querySelector('span')) === label); return c ? txt(c.querySelector('b')) : null; };
const ev = async () => (await import('${SYS}vehicle-design.mjs')).VehicleDesign.evaluate(app.design);
`;

/** Run `fn(arg)` in the page with the helpers in scope. */
const vd = (page, fn, arg = null) => page.evaluate(
  `(async () => { ${H}; return (${fn.toString()})(${JSON.stringify(arg)}); })()`);

/** Open a fresh designer (or one on a vehicle / with options) as `window.__vd`, rendered. */
const open = (page, { actorName = null, towing = null, towedBy = null } = {}) => page.evaluate(async o => {
  const a = n => (n ? game.actors.getName(n) : null);
  const app = game.sr3e.SR3EVehicleDesigner.open(a(o.actorName), { towing: a(o.towing), towedBy: a(o.towedBy) });
  window.__vd = app;
  for (let i = 0; i < 200 && !app.element?.querySelector('.vd-wizard'); i++) await new Promise(r => setTimeout(r, 50));
  return { step: app.step, title: app.title };
}, { actorName, towing, towedBy });

/** Make the newest open designer the one under test. */
const adoptNewest = page => page.evaluate(async () => {
  const all = [...foundry.applications.instances.values()].filter(x => x instanceof game.sr3e.SR3EVehicleDesigner);
  window.__vd = all.at(-1);
  for (let i = 0; i < 200 && !window.__vd.element?.querySelector('.vd-wizard'); i++) await new Promise(r => setTimeout(r, 50));
  return window.__vd.title;
});

/** Close every designer and every vehicle sheet. */
const closeAll = page => page.evaluate(async () => {
  for (const app of [...foundry.applications.instances.values()]) {
    if (app instanceof game.sr3e.SR3EVehicleDesigner || app.document?.type === 'vehicle') await app.close().catch(() => {});
  }
});

/** Press Create / Offer on the window under test and wait for the vehicle to exist. */
const create = async (page, name) => {
  await vd(page, async n => { await set('.vd-name', n); await go(5); setTimeout(() => $('.vd-save').click(), 0); }, name);
  await expect.poll(() => page.evaluate(n => !!game.actors.getName(n), name), { timeout: 20_000 }).toBe(true);
  await page.waitForTimeout(800);   // its mods and links are written after the actor appears
};

test.describe('§86 🛒 Vehicle Designer as a shop (TODO 297) — the window', () => {
  test.beforeEach(async ({ janitor }) => { await sweepTestActors(janitor.page); });
  test.afterEach(async ({ janitor }) => { await closeAll(janitor.page); await sweepTestActors(janitor.page); });

  test('result bar pinned · steps 1-3 · step tabs · chassis drawings · towed · tuning', async ({ janitor }) => {
    const p = janitor.page;
    await open(p);
    const r = await vd(p, async () => {
      const out = {};
      // Step 1: type chips with silhouettes; Drones switches them and adds the antenna.
      const chips = () => $$('.vd-type').map(c => ({ cat: c.dataset.cat, svg: c.querySelector('svg')?.innerHTML ?? '' }));
      const veh = chips();
      await click('[data-drones="1"]');
      const dr = chips();
      out.chipsHaveArt = veh.every(c => c.svg.length > 20) && dr.every(c => c.svg.length > 20);
      out.dronesDiffer = JSON.stringify(veh.map(c => c.cat)) !== JSON.stringify(dr.map(c => c.cat));
      const same = dr.find(d => veh.some(v => v.cat === d.cat));
      out.antenna = same ? same.svg.length > veh.find(v => v.cat === same.cat).svg.length : null;
      await click('[data-drones="0"]');
      out.specialChip = !!$('.vd-type[data-cat="special"] svg');
      // Chassis drawings: five bikes, five pictures; caterpillars share one, bigger for bigger Body; every card a blurb.
      await click('.vd-type[data-cat="bike"]');
      const bikes = $$('[data-chassis]');
      out.bikeArt = new Set(bikes.map(b => b.querySelector('.vd-card-art img')?.getAttribute('src') ?? b.querySelector('.vd-card-art')?.innerHTML)).size;
      out.bikes = bikes.length;
      out.blurbs = bikes.every(b => txt(b.querySelector('.vd-blurb')).length > 5 && b.title === txt(b.querySelector('.vd-blurb')));
      await click('.vd-type[data-cat="car"]');
      const cats = $$('[data-chassis^="caterpillar"]').map(b => ({ id: b.dataset.chassis, src: b.querySelector('img')?.getAttribute('src'), w: parseInt(b.querySelector('img')?.style.maxWidth ?? '100', 10) }));
      out.caterpillarOneArt = cats.length >= 2 && new Set(cats.map(c => c.src)).size === 1;
      const wOf = id => cats.find(c => c.id === id)?.w ?? 0;
      out.caterpillarScale = wOf('caterpillar-heavy') >= wOf('caterpillar-medium') && wOf('caterpillar-medium') >= wOf('caterpillar-light') && wOf('caterpillar-heavy') > wOf('caterpillar-miniature');
      await click('.vd-type[data-cat="special"]');
      const barge = $('[data-chassis="barge"]');
      out.bargeArt = barge?.querySelector('img')?.getAttribute('src') ?? barge?.querySelector('svg')?.innerHTML ?? null;
      out.allBlurbs = $$('[data-chassis]').every(b => txt(b.querySelector('.vd-blurb')).length > 5);

      // Click a Bike card → step 2, the tab names the chassis.
      await click('.vd-type[data-cat="bike"]');
      await click('[data-chassis="chopper"]');
      out.step2 = app.step;
      out.tab1 = txt($('.vd-step[data-step="1"] small'));
      out.plantCards = $$('[data-plant]').map(c => ({ icon: !!c.querySelector('.vd-plant-art svg'), t: txt(c.querySelector('.vd-card-stats')) }));
      out.noTuneYet = !$('.vd-tune');
      await click('[data-plant]');
      out.tuneOpens = !!$('.vd-tune');
      // Step tabs: filled, the active one blue, a done one's number green, the pick on its own line.
      await go(3);
      const tab1 = $('.vd-step[data-step="1"]'), tab3 = $('.vd-step[data-step="3"]');
      const cs = e => getComputedStyle(e);
      const label = tab1.querySelector('.vd-step-label').getBoundingClientRect(), sub = tab1.querySelector('small').getBoundingClientRect();
      out.tabs = { activeBg: cs(tab3).backgroundColor, inactiveBg: cs($('.vd-step[data-step="5"]')).backgroundColor,
        doneN: cs(tab1.querySelector('.vd-step-n')).borderColor, accent: cs(root()).getPropertyValue('--sr-accent').trim(),
        green: cs(root()).getPropertyValue('--sr-green').trim(), height: tab1.getBoundingClientRect().height,
        ownLine: sub.top >= label.bottom - 1, underline: cs(tab1).textDecorationLine + cs(tab1).borderBottomStyle };

      // Step 3 on the bike.
      out.airlock = !!optCard(/^Airlock$/);
      out.flightDeck = !!optCard(/^Flight Deck$/);
      await set('.vd-all-options', true);
      const air = optCard(/^Airlock$/);
      out.airlockMisfit = !!air?.classList.contains('vd-misfit') && !!air.querySelector('.vd-amber');
      const st = getComputedStyle(air);
      out.misfitLook = { opacity: Number(st.opacity), border: st.borderTopStyle, before: getComputedStyle(air, '::before').content };
      const fit = optCard(/^Flight Deck$/);
      out.fitLook = { opacity: Number(getComputedStyle(fit).opacity), misfit: fit.classList.contains('vd-misfit') };
      await addOption(/^Airlock$/);
      out.addedMisfit = app.design.options.some(o => o.id === 'airlock');
      out.pickedRow = txt($('.vd-picked'));
      return out;
    });
    expect(r.chipsHaveArt, 'type chips carry silhouettes').toBe(true);
    expect(r.dronesDiffer, 'Drones switches to the drone types').toBe(true);
    expect(r.antenna, 'the drone silhouette has the antenna on top').toBe(true);
    expect(r.specialChip, 'Special Vehicle has its (locomotive) chip').toBe(true);
    expect(r.bikes).toBe(5);
    expect(r.bikeArt, 'each bike has its own drawing').toBe(5);
    expect(r.blurbs, 'every bike card a one-liner, and the same on hover').toBe(true);
    expect(r.caterpillarOneArt, 'the caterpillars share a drawing').toBe(true);
    expect(r.caterpillarScale, '…drawn bigger for the bigger Body').toBe(true);
    expect(r.bargeArt, 'the barge has its own drawing').toMatch(/barge/);
    expect(r.allBlurbs).toBe(true);
    expect(r.step2, 'a chassis card opens step 2').toBe(2);
    expect(r.tab1).toBe('Chopper');
    expect(r.plantCards.length).toBeGreaterThan(0);
    for (const c of r.plantCards) { expect(c.icon).toBe(true); expect(c.t).toMatch(/Speed.*Accel.*Load.*Economy/); }
    expect(r.noTuneYet).toBe(true);
    expect(r.tuneOpens, 'a plant opens Tune it').toBe(true);
    expect(r.tabs.activeBg, 'the active tab is solid blue').not.toBe(r.tabs.inactiveBg);
    expect(r.tabs.height, 'big buttons').toBeGreaterThanOrEqual(26);
    expect(r.tabs.ownLine, 'the pick sits on its own line under the label').toBe(true);
    expect(r.tabs.underline).not.toMatch(/underline/);
    expect(r.airlock, 'Airlock is not listed on a bike').toBe(false);
    expect(r.flightDeck, 'Flight Deck is').toBe(true);
    expect(r.airlockMisfit, 'shown dashed with an amber reason').toBe(true);
    expect(r.misfitLook.opacity).toBeLessThan(1);
    expect(r.misfitLook.border).toBe('dashed');
    expect(r.misfitLook.before).toMatch(/Doesn't fit/);
    expect(r.fitLook).toEqual({ opacity: 1, misfit: false });
    expect(r.addedMisfit, '+ Add still works on a misfit (warn, never refuse)').toBe(true);
    expect(r.pickedRow).toMatch(/Airlock/);

    // Misfits sharpen on hover — a real mouse.
    const misfit = p.locator('.sr3e-vehicle-designer .vd-opt.vd-misfit').first();
    await misfit.scrollIntoViewIfNeeded();
    await misfit.hover();
    await expect.poll(() => misfit.evaluate(e => Number(getComputedStyle(e).opacity))).toBeGreaterThan(0.85);

    // Result bar pinned: scroll the window's content and the bar stays at its top.
    const pin = await vd(p, async () => {
      await go(4);
      app.setPosition({ height: 420 }); await wait(200);
      const bar = $('.vd-result');
      const sc = [root().querySelector('.window-content'), ...root().querySelectorAll('.window-content *')].find(e => e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY));
      const before = bar.getBoundingClientRect().top;
      sc.scrollTop = 600; await wait(100);
      return { position: getComputedStyle(bar).position, scrolled: sc.scrollTop, before, after: bar.getBoundingClientRect().top, name: !!bar.querySelector('.vd-name'), chips: txt(bar.querySelector('.vd-chips')) };
    });
    expect(pin.position).toBe('sticky');
    expect(pin.scrolled, 'the step scrolls').toBeGreaterThan(0);
    expect(Math.abs(pin.after - pin.before), 'the result bar stays put').toBeLessThan(2);
    expect(pin.name).toBe(true);
    expect(pin.chips).toMatch(/Handling.*Speed.*Accel.*Body.*Armor.*Sig.*CF.*Load.*Design Pts.*Cost/);
  });

  test('one-plant chassis · towed barge · trailer tuning · racing-cycle tuning', async ({ janitor }) => {
    const p = janitor.page;
    await open(p);
    const r = await vd(p, async () => {
      const out = {};
      await pickChassis('jet-fighter');
      out.onePlant = { picked: $$('[data-plant].picked').length, cards: $$('[data-plant]').length, plant: app.design.plant };
      // Towed: the barge.
      await pickChassis('barge');
      out.barge = { h3: txt($('.vd-towed h3')), body: txt($('.vd-towed')), tab: txt($('.vd-step[data-step="2"] small')) };
      await click('.vd-next');
      out.bargeNext = app.step;
      // Trailer, 53-foot.
      await pickChassis('trailer-53ft');
      const rows = () => $$('.vd-tune-table tr').slice(1).map(tr => ({ k: txt(tr.querySelector('th')), start: txt(tr.children[1]), result: txt(tr.children[3]), limit: txt(tr.children[4]), over: tr.classList.contains('vd-over-row') }));
      out.trailer = { towed: txt($('.vd-towed h3')), rows: rows() };
      const dp0 = (await ev()).dp.total;
      await set('[data-path="improve.load"]', 5000);
      out.trailer5k = { rows: rows(), dpUp: (await ev()).dp.total > dp0 };
      await set('[data-path="improve.load"]', 20000);
      out.trailer20k = rows();
      out.trailerWarn = (await ev()).warnings.filter(w => /power plant/i.test(w));
      // Tuning on a Racing Cycle with a plant.
      await pickChassis('racing-cycle');
      await pickPlant(/^G:Racing/);
      out.head = $$('.vd-tune-table tr:first-child th').map(txt).filter(Boolean);
      const trs = $$('.vd-tune-table tr').slice(1);
      out.titles = trs.every(tr => tr.title.length > 20);
      out.lineCount = trs.length;
      await set('[data-path="improve.speed"]', 999);
      const sp = $$('.vd-tune-table tr').find(tr => /^Speed/.test(txt(tr.querySelector('th'))));
      out.speedOver = { over: sp.classList.contains('vd-over-row'), warn: txt(sp.children[4]) };
      const lab = re => $$('.vd-tune label').find(l => re.test(txt(l)))?.title ?? '';
      out.smartTip = lab(/Smart materials/); out.freedCf = lab(/Freed CF/); out.freedLoad = lab(/Freed Load/);
      return out;
    });
    expect(r.onePlant.cards).toBe(1);
    expect(r.onePlant.picked, 'a chassis with one plant has it picked already').toBe(1);
    expect(r.onePlant.plant).toBeTruthy();
    expect(r.barge.h3).toBe('Towed — no power plant');
    expect(r.barge.body).toContain('Load 1,000,000 kg (max 10,000,000 kg)');
    expect(r.barge.tab).toBe('Towed');
    expect(r.bargeNext, 'Next goes on to options').toBe(3);
    expect(r.trailer.towed).toBe('Towed — no power plant');
    expect(r.trailer.rows.map(x => x.k)).toEqual(['Load (kg)', 'Cargo (CF)']);
    expect(r.trailer.rows[0]).toMatchObject({ start: '10000', limit: 'max 25000' });
    expect(r.trailer.rows[1]).toMatchObject({ start: '1200', limit: 'max 1600' });
    expect(r.trailer5k.rows[0].result).toBe('= 15000');
    expect(r.trailer5k.dpUp, 'the points go up').toBe(true);
    expect(r.trailer20k[0].over, '20,000 more is over the maximum').toBe(true);
    expect(r.trailer20k[0].limit).toContain('⚠');
    expect(r.trailerWarn, 'no "Pick a power plant" warning').toEqual([]);
    expect(r.head).toEqual(['Start', 'Added', 'Result', 'Limit']);
    expect(r.lineCount).toBeGreaterThanOrEqual(8);
    expect(r.titles, 'every row has a tooltip').toBe(true);
    expect(r.speedOver.over).toBe(true);
    expect(r.speedOver.warn).toContain('⚠');
    expect(r.smartTip).toMatch(/Smart materials.*points/);
    expect(r.freedCf).toMatch(/CF freed/);
    expect(r.freedLoad).toMatch(/Load freed/);
  });

  test('options: amphibious, entry points, ballast, setup time, SunCell, aux engine, work shop / facility', async ({ janitor }) => {
    const p = janitor.page;
    await open(p);
    const r = await vd(p, async () => {
      const out = {};
      const misfitText = re => { const c = optCard(re); return c ? (c.classList.contains('vd-misfit') ? txt(c.querySelector('.vd-amber')) : 'fits') : 'hidden'; };
      await pickChassis('chopper');
      await click('[data-plant]');
      await go(3);
      out.bikeDepth = misfitText(/^Depth Enhancement$/); out.bikeBallast = misfitText(/^Ballast Tanks$/);
      out.entry = txt(optCard(/^Extra Entry Points$/));
      out.setupBike = misfitText(/^Setup\/Breakdown Time$/);
      await go(4);
      await addMod('Amphibious', /^Amphibious Package/);
      await go(3);
      out.amphDepth = misfitText(/^Depth Enhancement$/); out.amphBallast = misfitText(/^Ballast Tanks$/);
      // SunCell is never on a bike.
      await go(4);
      await set('.vd-all-mods', true);
      await search('SunCell');
      out.sunBike = txt(modCard(/SunCell/)?.querySelector('.vd-amber'));
      // A boat: Ballast Tanks hidden, with the book's reason.
      await pickChassis('speedboat');
      await click('[data-plant]');
      await go(3);
      out.boatHidden = misfitText(/^Ballast Tanks$/);
      await set('.vd-all-options', true);
      out.boatBallast = misfitText(/^Ballast Tanks$/);
      // Setup/Breakdown: a 55' trailer (Body 7) no, a Body 3 drone yes.
      await pickChassis('trailer-53ft');
      await go(3);
      out.setupTrailer = misfitText(/^Setup\/Breakdown Time$/);
      await pickChassis('walker-large');
      await click('[data-plant]');
      await go(3);
      out.setupDrone = misfitText(/^Setup\/Breakdown Time$/);
      // SunCell on a gasoline sedan: hidden; a Hybrid Engine option shows it.
      await pickChassis('sedan');
      await pickPlant(/^G:/);
      await go(4);
      await set('.vd-all-mods', false);
      await search('SunCell');
      out.sunGas = !!modCard(/SunCell/);
      await set('.vd-all-mods', true);
      out.sunGasWhy = txt(modCard(/SunCell/)?.querySelector('.vd-amber'));
      await set('.vd-all-mods', false);
      await go(3);
      if ($('.vd-all-options')?.checked) await set('.vd-all-options', false);
      await addOption(/^Hybrid Engine$/);
      await go(4);
      await search('SunCell');
      const sun = modCard(/SunCell/);
      out.sunHybrid = !!sun && !sun.classList.contains('vd-misfit');
      if (sun) await act(() => sun.querySelector('[data-add-mod]').click());
      out.sunAdded = app.design.mods.some(m => /SunCell/.test(m.name));
      // Auxiliary Engine with a dropdown of the chassis' plants.
      await go(3);
      app.design.options = [];
      await act(() => app.render());
      await addOption(/^Auxiliary Engine$/);
      const sel = $('select[data-path="options.0.auxPlant"]');
      out.auxOpts = [...sel.options].map(o => o.textContent.trim());
      const pick = [...sel.options].find(o => o.value && /Electric/.test(o.textContent)) ?? [...sel.options][1];
      await set(sel, pick.value);
      const priced = (await ev()).options[0];
      out.aux = { want: Number(/— ([\d.]+) pts/.exec(pick.textContent)?.[1]), dp: priced.dp ?? priced.computed?.dp };
      await go(4);
      await set('.vd-all-mods', false);
      await search('SunCell');
      out.sunAuxElectric = !!modCard(/SunCell/);
      // Work Shop and Facility.
      await go(3);
      app.design.options = [];
      await act(() => app.render());
      if (!$('.vd-all-options')?.checked) await set('.vd-all-options', true);
      await addOption(/^Work Shop$/);
      const ws = $('select[data-path="options.0.shop"]');
      out.shopKinds = [...ws.options].filter(o => o.value).map(o => o.textContent.trim());
      const gun = [...ws.options].find(o => /Gunsmith/.test(o.textContent));
      await set(ws, gun.value);
      out.shop = { price: Number(gun.textContent.replace(/[^\d]/g, '')), dp: (await ev()).options[0].dp };
      await addOption(/^Facility$/);
      const fs = $('select[data-path="options.1.facility"]');
      out.facilityKinds = [...fs.options].filter(o => o.value).map(o => o.textContent.trim());
      await set(fs, [...fs.options].find(o => /Vehicle/.test(o.textContent)).value);
      const fac = (await ev()).options[1];
      out.facility = { cf: fac.cf, dp: fac.dp };
      return out;
    });
    expect(r.bikeDepth, 'Depth Enhancement hidden on a bike').toBe('hidden');
    expect(r.bikeBallast).toBe('hidden');
    expect(r.amphDepth, 'with an Amphibious Package they are listed').toBe('fits');
    expect(r.amphBallast).toBe('fits');
    expect(r.entry).toMatch(/Up to \d+ for this chassis/);
    expect(r.boatHidden).toBe('hidden');
    expect(r.boatBallast).toMatch(/Not for submarine, boat or ship chassis/);
    expect(r.setupBike, 'a Body 2 vehicle lists Setup/Breakdown').toBe('fits');
    expect(r.setupTrailer).toContain('Body 2 or less only (drones Body 3) — this one is Body 7');
    expect(r.setupDrone, 'a Body 3 drone lists it').toBe('fits');
    expect(r.sunBike, 'SunCell never on a bike').toBeTruthy();
    expect(r.sunGas, 'hidden on a gasoline car').toBe(false);
    expect(r.sunGasWhy).toMatch(/Needs an electric drive/);
    expect(r.sunHybrid, 'a Hybrid Engine shows SunCell').toBe(true);
    expect(r.sunAdded, '…and it can be added').toBe(true);
    expect(r.auxOpts[0]).toBe('Same as the main plant');
    expect(r.auxOpts.slice(1).every(o => /— [\d.]+ pts$/.test(o))).toBe(true);
    expect(r.aux.dp, 'the plant sets the row\'s Points').toBe(r.aux.want);
    expect(r.sunAuxElectric, 'an electric Auxiliary Engine shows SunCell').toBe(true);
    for (const k of ['General', 'Computer', 'Cyberware', 'Electronic', 'Gunsmith', 'Vehicle']) {
      expect(r.shopKinds.join('|')).toContain(k);
      expect(r.facilityKinds.join('|')).toContain(k);
    }
    expect(r.shopKinds.every(o => /¥$/.test(o)), 'each with its price').toBe(true);
    expect(r.shop.dp).toBeGreaterThan(0);
    expect(r.facility.cf, 'a Vehicle facility is 500 CF').toBe(500);
  });

  test('mod shop: shelves, cards, fit, search, cart levels, once-per-vehicle, turrets, aftermarket, full names', async ({ janitor }) => {
    const p = janitor.page;
    await open(p);
    const r = await vd(p, async () => {
      const out = {};
      await pickChassis('chopper');
      await click('[data-plant]');
      await go(4);
      out.shelves = $$('.vd-shelf').map(s => ({ icon: !!s.querySelector('svg'), n: txt(s.querySelector('small')) }));
      // Every card on every shelf: a one-liner, points, CF, Load, its page.
      let bad = [];
      for (const s of $$('.vd-shelf').map(x => x.dataset.shelf)) {
        await click('.vd-shelf[data-shelf="' + s + '"]');
        for (const c of $$('.vd-mod')) {
          const t = txt(c.querySelector('.vd-card-stats'));
          if (!txt(c.querySelector('.vd-blurb')) || !/Pts/.test(t) || !/CF/.test(t) || !/Load/.test(t) || !txt(c.querySelector('.vd-card-page'))) bad.push(txt(nameOf(c)));
        }
      }
      out.badCards = bad;
      await search('Gyro'); out.gyroBike = !!modCard(/Bike Gyro/);
      await search('Sidecar'); out.sidecarsBike = $$('.vd-mod').filter(c => /Sidecar/.test(txt(nameOf(c)))).length;
      await search('');
      await click('.vd-shelf[data-shelf="engine"]');
      const engineIcon = $('.vd-mod .vd-mod-icon svg')?.innerHTML;
      await search('armor');
      const icons = $$('.vd-mod').map(c => c.querySelector('.vd-mod-icon svg')?.innerHTML);
      out.armorShelves = { n: icons.length, offShelf: icons.some(i => i !== engineIcon), noTabActive: !$('.vd-shelf.active') };
      // Full names on hover, card and cart.
      await search('Rem-Contr');
      out.remCard = nameOf(modCard(/Rem-Contr/))?.title;
      await addMod('Rem-Contr', /Rem-Contr/);
      out.remCart = $$('.vd-cart-name').find(n => /Rem-Contr/.test(txt(n)))?.title;
      // Levels: Autonav 1-4, Nitrous 1-6, CMC 1-9; Datajack no Lv.
      await set('.vd-all-mods', true);
      await search('Autonav'); out.autonavCard = txt(modCard(/Autonav/)?.querySelector('.vd-card-stats'));
      await search('Nitrous'); out.nitroCard = txt(modCard(/Nitrous/)?.querySelector('.vd-card-stats'));
      await search('Cont. Manu'); out.cmcCard = txt(modCard(/Cont\. Manu/)?.querySelector('.vd-card-stats'));
      await addMod('Autonav', /Autonav/);
      const i = app.design.mods.findIndex(m => /Autonav/.test(m.name));
      const lv = $('[data-path="mods.' + i + '.level"]');
      out.autonavLv = { max: lv?.max, cap: txt(lv?.parentElement.querySelector('.vd-dim')) };
      const dpBefore = app.design.mods[i].dp;
      await set('[data-path="mods.' + i + '.level"]', 3);
      out.lvPoints = { before: dpBefore, after: app.design.mods[i].dp };
      await set('[data-path="mods.' + i + '.level"]', 10);
      const line = $$('.vd-cart-item')[i];
      out.lv10 = { warn: line.classList.contains('vd-cart-warn'), why: txt(line.querySelector('.vd-cart-why')) };
      await set('.vd-all-mods', true);
      await addMod('Datajack', /^Datajack Port/);
      const j = app.design.mods.findIndex(m => /^Datajack Port/.test(m.name));
      await set('.vd-all-mods', false);
      out.datajackLv = j >= 0 ? !!$('[data-path="mods.' + j + '.level"]') : 'not added';
      // Once per vehicle.
      await addMod('Turbo', /Turbocharging/);
      const turbo = modCard(/Turbocharging/);
      out.turbo = { inCart: txt(turbo.querySelector('.vd-in-cart')), add: !!turbo.querySelector('[data-add-mod]'), n: app.design.mods.filter(m => /Turbocharging/.test(m.name)).length };
      await act(() => turbo.querySelector('.vd-in-cart').click());
      out.turboAfterClick = app.design.mods.filter(m => /Turbocharging/.test(m.name)).length;
      // Turrets: sizes, variants, another.
      await set('.vd-all-mods', true);
      await search('Turret');
      out.small = txt(modCard(/^Small Turret$/)?.querySelector('.vd-turret-holds'));
      out.mini = txt(modCard(/^Mini-Turret\(Pop-Up\)$/)?.querySelector('.vd-turret-holds'));
      out.everyTurretHolds = $$('.vd-mod').filter(c => /Turret/.test(txt(nameOf(c)))).every(c => !!c.querySelector('.vd-turret-holds'));
      await addMod('Turret', /^Mini-Turret\(Pop-Up\)$/);
      const state = re => { const c = modCard(re); return { picked: c.classList.contains('picked'), btn: txt(c.querySelector('[data-add-mod], .vd-in-cart')) }; };
      out.popup = state(/^Mini-Turret\(Pop-Up\)$/);
      out.antiAir = state(/^Mini-Turret\(Anti-Air\)$/);
      out.plainMini = state(/^Mini-Turret$/);
      out.pickedCount = $$('.vd-mod.picked').filter(c => /Mini-Turret/.test(txt(nameOf(c)))).length;
      // Aftermarket: 0 points, a note, no ⚠.
      await addMod('Morphing', /Morphing License Plate/);
      const plate = modCard(/Morphing License Plate/);
      out.plateCard = txt(plate);
      const k = app.design.mods.findIndex(m => /Morphing/.test(m.name));
      const pl = $$('.vd-cart-item')[k];
      out.plateCart = { dp: app.design.mods[k].dp, warn: pl.classList.contains('vd-cart-warn'), text: txt(pl) };
      // The bike gyro and sidecars on a car: hidden until "show mods that don't fit".
      await set('.vd-all-mods', false);
      await pickChassis('sedan');
      await click('[data-plant]');
      await go(4);
      await search('Gyro'); out.gyroCar = !!modCard(/Bike Gyro/);
      await search('Sidecar'); out.sidecarsCar = $$('.vd-mod').filter(c => /Sidecar/.test(txt(nameOf(c)))).length;
      await set('.vd-all-mods', true);
      await search('Gyro');
      out.gyroCarAll = { shown: !!modCard(/Bike Gyro/), misfit: !!modCard(/Bike Gyro/)?.classList.contains('vd-misfit') };
      return out;
    });
    expect(r.shelves.length).toBeGreaterThan(3);
    for (const s of r.shelves) { expect(s.icon).toBe(true); expect(s.n).toMatch(/^\d+$/); }
    expect(r.badCards, 'every card: a one-liner, points, CF, Load, page').toEqual([]);
    expect(r.gyroBike).toBe(true);
    expect(r.sidecarsBike).toBeGreaterThanOrEqual(3);
    expect(r.armorShelves, '"armor" searches every shelf, not just the open one').toEqual({ n: expect.any(Number), offShelf: true, noTabActive: true });
    expect(r.armorShelves.n).toBeGreaterThan(2);
    expect(r.remCard).toBe('Remote-Control Interface Body');
    expect(r.remCart).toBe('Remote-Control Interface Body');
    expect(r.autonavCard).toContain('levels 1-4');
    expect(r.nitroCard).toContain('levels 1-6');
    expect(r.cmcCard).toContain('levels 1-9');
    expect(r.autonavLv).toEqual({ max: '4', cap: '/4' });
    expect(r.lvPoints.after, 'set its Lv and the points follow').not.toBe(r.lvPoints.before);
    expect(r.lv10.warn, 'Lv 10 turns the line amber').toBe(true);
    expect(r.lv10.why, 'with a reason').toMatch(/⚠ ./);   // which reason: the TODO 339 test below
    expect(r.datajackLv, 'Datajack Port has no Lv box').toBe(false);
    expect(r.turbo).toEqual({ inCart: '✓ In cart', add: false, n: 1 });
    expect(r.turboAfterClick).toBe(1);
    expect(r.small).toContain('Weapon Value 3 — up to an assault cannon or autocannon');
    expect(r.mini).toContain('Weapon Value 1 — up to an SMG');
    expect(r.everyTurretHolds).toBe(true);
    expect(r.popup.picked).toBe(true);
    expect(r.popup.btn).toMatch(/\+ Another \(1\)/);
    expect(r.antiAir).toEqual({ picked: false, btn: '+ Add' });
    expect(r.plainMini).toEqual({ picked: false, btn: '+ Add' });
    expect(r.pickedCount, 'only the Pop-Up card is highlighted').toBe(1);
    expect(r.plateCard).toMatch(/Pts 0/);
    expect(r.plateCard).toContain('Aftermarket');
    expect(r.plateCard).not.toContain('⚠');
    expect(r.plateCart.dp).toBe(0);
    expect(r.plateCart.warn).toBe(false);
    expect(r.plateCart.text).toContain('Aftermarket — no design cost');
    expect(r.gyroCar, 'the bike gyro is hidden on a car').toBe(false);
    expect(r.sidecarsCar).toBe(0);
    expect(r.gyroCarAll).toEqual({ shown: true, misfit: true });
  });

  test('cart: an over-maximum level says so (TODO 339 — fails until fixed)', async ({ janitor }) => {
    test.fail(true, 'TODO 339: cartWarning reports "no design cost" first, hiding the over-maximum reason');
    const p = janitor.page;
    await open(p);
    const why = await vd(p, async () => {
      await pickChassis('sedan'); await click('[data-plant]'); await go(4);
      await set('.vd-all-mods', true);
      await addMod('Autonav', /Autonav/);
      const i = app.design.mods.findIndex(m => /Autonav/.test(m.name));
      await set('[data-path="mods.' + i + '.level"]', 10);
      return txt($$('.vd-cart-item')[i].querySelector('.vd-cart-why'));
    });
    expect(why).toContain("Level 10 is over the book's maximum of 4");
  });

  test('book stat line (tractor, helicopter) · availability explained · readable text', async ({ janitor }) => {
    const p = janitor.page;
    await open(p);
    const r = await vd(p, async () => {
      const out = {};
      await pickChassis('tractor');
      await pickPlant(/^D:/);
      out.labels = $$('.vd-chips-book .vd-chip span').map(txt);
      out.base = { fuel: chip('Fuel'), econ: chip('Econ'), range: chip('Range') };
      await set('[data-path="improve.economySteps"]', 20);
      out.eco = { econ: chip('Econ'), range: chip('Range') };
      await go(3);
      await addOption(/^Fuel Tank Enlargement$/);
      await set('[data-path="options.0.level"]', 250);
      out.fuel = chip('Fuel');
      // Availability explained.
      await go(5);
      out.avail = txt($('.vd-avail-why'));
      out.priceStep = { cls: !!$('select[data-path="vehicleClass"]'), lines: $$('.vd-line').length };
      await set('[data-path="extraNuyen"]', 2000000);
      const e = await ev();
      out.over = { why: txt($('.vd-avail-why')), warn: e.warnings.find(w => /Availability/i.test(w)) ?? null, aWhy: e.availability?.why };
      // Readable text: hint / dim / caption colours against the window's background.
      const lum = c => { const m = c.match(/[\d.]+/g).map(Number); const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
      let bg = root().querySelector('.window-content'); let bgc = getComputedStyle(bg).backgroundColor;
      for (let el = bg; el && /rgba\(0, 0, 0, 0\)|transparent/.test(bgc); el = el.parentElement) bgc = getComputedStyle(el).backgroundColor;
      const ratio = el => { const a = lum(getComputedStyle(el).color), b = lum(bgc); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
      out.contrast = Object.fromEntries(['.vd-hint', '.vd-dim', '.vd-line .vd-dim', 'legend'].map(s => [s, $(s) ? Math.round(ratio($(s)) * 10) / 10 : null]));
      await go(4);
      out.contrast['.vd-card-page'] = Math.round(ratio($('.vd-card-page')) * 10) / 10;
      out.contrast['.vd-card-stats'] = Math.round(ratio($('.vd-card-stats')) * 10) / 10;
      out.contrast['.vd-step small'] = Math.round(ratio($('.vd-step:not(.active) small')) * 10) / 10;
      // A helicopter's L/T.
      await pickChassis('utility-helicopter');
      await click('[data-plant]');
      out.heli = chip('L/T');
      return out;
    });
    expect(r.labels).toEqual(['Seating', 'Entry', 'Fuel', 'Econ', 'Range', 'S/B', 'L/T', 'Chassis', 'SI', 'Avail']);
    expect(r.base).toEqual({ fuel: '750 liters', econ: '3 km/l', range: '2,250 km' });
    expect(r.eco).toEqual({ econ: '6 km/l', range: '4,500 km' });
    expect(r.fuel).toBe('1,000 liters');
    expect(r.avail).toMatch(/^Availability: [\d,]+¥ ÷ 20,000 = \d+ → \d+ \(the whole vehicle's price, R3R p\.113\) — biggest costs: .+\(.+pts\), .+\(.+pts\), .+\(.+pts\)$/);
    expect(r.priceStep.cls).toBe(true);
    expect(r.priceStep.lines).toBeGreaterThan(2);
    expect(r.over.warn, 'past 30 the warning…').toBeTruthy();
    expect(r.over.warn, '…carries the same sum').toContain(r.over.aWhy);
    for (const [sel, c] of Object.entries(r.contrast)) if (c != null) expect(c, `${sel} reads clearly (contrast)`).toBeGreaterThanOrEqual(4.5);
    expect(r.heli).toBe('VTOL');
  });

  test('Create with mods · token icon · reopen on step 5 · Offer changes', async ({ janitor }) => {
    const p = janitor.page;
    const NAME = '__TEST Shop Bike';
    await open(p);
    const warnings = await vd(p, async () => {
      await pickChassis('chopper');
      await click('[data-plant]');
      await go(4);
      await set('.vd-all-mods', true);
      await addMod('Nitrous', /Nitrous/);
      await addMod('Gyro', /Bike Gyro/);
      await go(5);
      return { warn: $$('.vd-price .vd-amber').map(txt), lines: $$('.vd-line').map(txt) };
    });
    expect(warnings.lines.join('|')).toMatch(/Nitrous/);
    await create(p, NAME);
    const made = await p.evaluate(n => {
      const a = game.actors.getName(n);
      return { mods: a.items.filter(i => i.type === 'vehiclemod').map(i => i.name), img: a.img, tok: a.prototypeToken.texture.src,
        design: !!a.getFlag('The2ndChumming3e', 'design') };
    }, NAME);
    expect(made.mods.some(m => /Nitrous/.test(m)) && made.mods.some(m => /Gyro/.test(m)), 'Create makes it with its mods').toBe(true);
    expect(made.img).toMatch(/styles\/vehicles\/top\/[\w-]+\.webp$/);
    expect(made.tok).toBe(made.img);
    expect(made.design).toBe(true);
    // A dragged token takes the icon.
    const tokenSrc = await p.evaluate(async n => (await game.actors.getName(n).getTokenDocument()).texture.src, NAME);
    expect(tokenSrc).toBe(made.img);

    // Reopen from the vehicle → step 5; change something; Offer changes; the picture stays.
    await closeAll(p);
    await p.evaluate(n => game.actors.getName(n).update({ img: 'icons/svg/mystery-man.svg' }), NAME);
    const re = await open(p, { actorName: NAME });
    expect(re.step, 'a stored design reopens on step 5').toBe(5);
    await vd(p, async () => { await go(2); await set('[data-path="improve.speed"]', 5); await go(5); setTimeout(() => $('.vd-save').click(), 0); });
    const dlg = p.locator('.application.dialog').filter({ hasText: /Tick the stats|already match/ }).last();
    await expect(dlg).toBeVisible();
    await expect(dlg).toContainText(/Speed/);
    await dlg.locator('button', { hasText: 'Apply ticked' }).click();
    await expect.poll(() => p.evaluate(n => game.actors.getName(n).getFlag('The2ndChumming3e', 'design')?.improve?.speed, NAME)).toBe(5);
    expect(await p.evaluate(n => game.actors.getName(n).img, NAME), 're-saving leaves its picture alone').toBe('icons/svg/mystery-man.svg');
  });

  test('truck and trailer · road train of five · hitching · who can tow', async ({ janitor }) => {
    test.setTimeout(300_000);
    const p = janitor.page;
    const TRAILER = '__TEST Shop Trailer', TRUCK = '__TEST Shop Truck';
    // A trailer, then its tow vehicle from its footer.
    await open(p);
    await vd(p, async () => { await pickChassis('trailer-53ft'); });
    await create(p, TRAILER);
    const tow = await vd(p, async () => ({ btn: txt($('.vd-tow')), add: !!$('.vd-add-trailer') }));
    expect(tow.btn).toBe('🚚 Design its tow vehicle');
    expect(tow.add).toBe(false);
    await vd(p, async () => { $('.vd-tow').click(); });
    await p.waitForTimeout(500);
    expect(await adoptNewest(p)).toBe(`🛠 Vehicle Designer — tow vehicle for ${TRAILER}`);
    await vd(p, async () => { await pickChassis('tractor'); await pickPlant(/^D:/); });
    await create(p, TRUCK);
    await closeAll(p);
    await open(p, { actorName: TRAILER });
    expect(await vd(p, async () => txt($('.vd-tow-link')))).toBe(`Towed by ${TRUCK}`);
    await closeAll(p);

    // A road train: four more trailers from the truck's footer → 5/5, greyed.
    await open(p, { actorName: TRUCK });
    expect(await vd(p, async () => txt($('.vd-add-trailer')))).toBe('🚛 Add a trailer (1/5)');
    for (let n = 2; n <= 5; n++) {
      await vd(p, async () => { $('.vd-add-trailer').click(); });
      await p.waitForTimeout(500);
      expect(await adoptNewest(p)).toBe(`🛠 Vehicle Designer — a trailer for ${TRUCK}`);
      await vd(p, async () => { await pickChassis('trailer-53ft'); });
      await create(p, `__TEST Shop Trailer ${n}`);
      await closeAll(p);
      await open(p, { actorName: TRUCK });
    }
    const full = await vd(p, async () => ({ t: txt($('.vd-add-trailer')), dis: $('.vd-add-trailer').disabled, rows: $$('.vd-hitch').length,
      ticked: $$('.vd-hitch:checked').length, legend: txt($('.vd-trailers legend')) }));
    expect(full).toEqual({ t: '🚛 Add a trailer (5/5)', dis: true, rows: 5, ticked: 5, legend: expect.stringMatching(/Trailers/) });
    const all5 = await vd(p, async () => ({ hint: txt($('.vd-trailers .vd-hint')), warn: txt($('.vd-trailers .vd-amber')) }));
    expect(all5.warn, 'five trailers out-load the tractor').toMatch(/./);
    // The city run: untick three.
    for (let i = 0; i < 3; i++) await vd(p, async () => { await set($$('.vd-hitch:checked')[0], false); });
    const city = await vd(p, async () => ({ hint: txt($('.vd-trailers .vd-hint')), warn: txt($('.vd-trailers .vd-amber')) }));
    expect(city.hint).toMatch(/^2 hitched, carrying up to 20,000 kg/);
    // Tune the truck's Load up to cover them → the warning clears.
    const fixed = await vd(p, async () => {
      await go(2); await set('[data-path="improve.load"]', 50000); await go(5);
      return { hint: txt($('.vd-trailers .vd-hint')), warn: txt($('.vd-trailers .vd-amber')) };
    });
    if (city.warn) expect(fixed.warn, 'tuning the Load up clears it').toBe('');
    expect(all5.warn || city.warn).toBeTruthy();

    // Who can tow: the window's own footer button, chassis by chassis.
    const canTow = await vd(p, async () => {
      const ids = { jet: 'jet-fighter', heli: 'utility-helicopter', sub: 'attack-submarine', walker: 'walker-large',
        bike: 'chopper', car: 'sedan', hover: 'hovercraft-light', boat: 'speedboat', loco: 'locomotive-switcher' };
      return Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, /Add a trailer/.test(app._towButton(tables.CHASSIS.find(c => c.id === id)))]));
    });
    expect(canTow).toEqual({ jet: false, heli: false, sub: false, walker: false, bike: true, car: true, hover: true, boat: true, loco: true });
  });

  test('book filter: VAUBAN only with the France Sourcebook on', async ({ janitor }) => {
    const p = janitor.page;
    const before = await p.evaluate(() => foundry.utils.deepClone(game.settings.get('The2ndChumming3e', 'allowedBooks')));
    const vauban = async () => {
      await open(p);
      const n = await vd(p, async () => {
        await pickChassis('sedan'); await click('[data-plant]'); await go(4);
        await set('.vd-all-mods', true); await search('VAUBAN');
        return $$('.vd-mod').length;
      });
      await closeAll(p);
      return n;
    };
    try {
      await p.evaluate(b => game.settings.set('The2ndChumming3e', 'allowedBooks', { ...b, fra: false }), before);
      expect(await vauban(), 'France off → no VAUBAN').toBe(0);
      await p.evaluate(b => game.settings.set('The2ndChumming3e', 'allowedBooks', { ...b, fra: true }), before);
      expect(await vauban(), 'France on, reopened → VAUBAN mods').toBeGreaterThanOrEqual(2);
    } finally {
      await p.evaluate(b => game.settings.set('The2ndChumming3e', 'allowedBooks', b), before);
    }
  });

  test('turret Weapon Value on the vehicle sheet: a Vanquisher on a Mini Turret warns 2.5 of 2', async ({ janitor }) => {
    const p = janitor.page;
    const r = await p.evaluate(async () => {
      const find = async (_c, re) => {
        for (const pack of game.packs.filter(x => x.documentName === 'Item')) {
          const e = (await pack.getIndex()).find(x => re.test(x.name));
          if (e) return (await pack.getDocument(e._id)).toObject();
        }
        throw new Error('no pack item ' + re);
      };
      const turret = await find('sr3e-r3-vehicle-mods', /^Mini-Turret \(Vehicle\)$/);
      const gun = await find('sr3e-r3-vehicle-weapons', /Vanquisher/);
      const a = await Actor.create({ name: '__TEST Turret Van', type: 'vehicle' });
      const [t] = await a.createEmbeddedDocuments('Item', [turret]);
      gun.system.mountId = t.id;
      await a.createEmbeddedDocuments('Item', [gun]);
      await a.sheet.render(true);
      for (let i = 0; i < 60 && !a.sheet.element?.querySelector('.sr-vehicle-mounts'); i++) await new Promise(res => setTimeout(res, 100));
      const text = [...(a.sheet.element?.querySelectorAll('.sr-vehicle-mounts') ?? [])].map(e => e.textContent).join(' ').replace(/\s+/g, ' ');
      await a.sheet.close();
      return text;
    });
    expect(r).toMatch(/Weapon Value 2\.5 \/ 2/);
    expect(r).toMatch(/carries Weapon Value 2\.5; it takes 2/);
  });

  test('tokens to scale: GMC 4201 and a designed van on 1 m and 3 m grids; hand sizes kept · Rideable seats', async ({ janitor }) => {
    const p = janitor.page;
    const r = await p.evaluate(async () => {
      const out = {};
      const pack = game.packs.get('The2ndChumming3e.sr3e-r3-vehicles');
      const e = (await pack.getIndex()).find(x => x.name === 'GMC 4201');
      const src = (await pack.getDocument(e._id)).toObject();
      delete src._stats;
      const gmc = await Actor.create(src);   // its own name: the footprint is stamped from it at creation
      await gmc.update({ name: '__TEST GMC 4201' });
      const s1 = await Scene.create({ name: '__TEST Scale 1m', width: 1000, height: 1000, grid: { type: 1, size: 50, distance: 1, units: 'm' } });
      const s3 = await Scene.create({ name: '__TEST Scale 3m', width: 1000, height: 1000, grid: { type: 1, size: 50, distance: 3, units: 'm' } });
      const place = async (scene, actor, extra = {}) => {
        const td = (await actor.getTokenDocument({ x: 100, y: 100, ...extra })).toObject();
        const [t] = await scene.createEmbeddedDocuments('Token', [td]);
        return [t.width, t.height, t.flags?.Rideable ?? null];
      };
      try {
        out.gmc1 = await place(s1, gmc);
        out.gmc3 = await place(s3, gmc);
        out.hand = await place(s1, gmc, { width: 4, height: 4 });
        // A prototype sized by hand keeps its size.
        const copy = await Actor.create({ ...src, prototypeToken: { ...src.prototypeToken, width: 3, height: 3 } });
        await copy.update({ name: '__TEST GMC Hand' });
        out.proto = await place(s1, copy);
        out.rideable = !!game.modules.get('Rideable')?.active;
      } finally { await s1.delete(); await s3.delete(); }
      return out;
    });
    expect(r.gmc1.slice(0, 2), '1 m grid').toEqual([2.5, 9]);
    expect(r.gmc3[0], 'about 0.75 × 3 on 3 m squares').toBeCloseTo(0.75, 1);
    expect(r.gmc3[1]).toBeCloseTo(3, 0);
    expect(r.hand.slice(0, 2), 'a token sized by hand keeps its size').toEqual([4, 4]);
    expect(r.proto.slice(0, 2), 'a prototype sized by hand keeps its size').toEqual([3, 3]);
    if (r.rideable) expect(r.gmc1[2]?.MaxRiderFlag).toBeGreaterThan(0);

    // A designed van, placed on a 1 m grid.
    await open(p);
    await vd(p, async () => { await pickChassis('van'); await click('[data-plant]'); });
    await create(p, '__TEST Shop Van');
    const van = await p.evaluate(async () => {
      const s1 = await Scene.create({ name: '__TEST Scale Van', width: 1000, height: 1000, grid: { type: 1, size: 50, distance: 1, units: 'm' } });
      try {
        const td = (await game.actors.getName('__TEST Shop Van').getTokenDocument({ x: 100, y: 100 })).toObject();
        const [t] = await s1.createEmbeddedDocuments('Token', [td]);
        return [t.width, t.height];
      } finally { await s1.delete(); }
    });
    expect(van[0]).toBeCloseTo(2, 0);
    expect(van[1]).toBeGreaterThanOrEqual(5);
    expect(van[1]).toBeLessThanOrEqual(6);
  });
});
