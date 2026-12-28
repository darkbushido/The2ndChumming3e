/**
 * 🛠 Everything on the web gear designer pressed once (the maintainer, 2026-12-28: "make sure to test the build/mod weapons/vehicles/armor/gear
 * pages work"). No Foundry. For the Weapon, Armour, Vehicle (design and book), Deck and Program tabs: every base item is picked, every step opened,
 * every mod shown is added to one of them, and after each press the page must have drawn, with a readable price and no script error, "undefined",
 * "NaN" or "[object Object]" in its text; the link brings each design back.
 */
/* global press, bad, look, redraw */   // put on the page by open()
import { test, expect } from '@playwright/test';
import { startDesigner, settled } from './designer-server.mjs';

let server;
test.beforeAll(async () => { server = await startDesigner(Number(process.env.DESIGNER_PORT) || 5181); });
test.afterAll(() => server?.stop());
test.describe.configure({ timeout: 240_000 });

/** Open a tab of the page, with `window.press(selector|element)` — clicks and waits for the page to redraw — and `window.look(where)`. */
async function open(page, kind, mode) {
  const errors = []; page.on('pageerror', e => errors.push(String(e.stack ?? e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  await page.addInitScript(() => {
    let drawn = 0; const was = history.replaceState.bind(history); history.replaceState = (...a) => { was(...a); drawn++; };
    globalThis.bad = [];
    globalThis.redraw = async act => { const n = drawn; act(); for (let t = 0; t < 400 && drawn === n; t++) await new Promise(r => setTimeout(r, 4)); if (drawn === n) globalThis.bad.push(`nothing drawn after ${globalThis.where}`); };
    globalThis.press = async (sel, where) => { globalThis.where = where ?? String(sel); const e = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!e) { globalThis.bad.push(`no ${globalThis.where}`); return false; } await globalThis.redraw(() => e.click()); globalThis.look(); return true; };
    globalThis.look = () => { const r = [...document.querySelectorAll('[id$="-root"]')].find(x => !x.hidden); const t = r?.innerText ?? ''; const m = /.{0,50}(undefined|NaN|\[object|Infinity).{0,30}/.exec(t); if (m || t.length < 40) globalThis.bad.push(`${globalThis.where}: ${m ? m[0].replace(/\s+/g, ' ') : 'an empty page'}`); };
  });
  await page.goto(server.url); await settled(page);
  if (kind !== 'weapon') await page.evaluate(k => press(`[data-kind="${k}"]`), kind);
  if (mode) await page.evaluate(m => press(`[data-mode="${m}"]`), mode);
  return errors;
}
const done = async (page, errors, counts) => { const bad = await page.evaluate(() => globalThis.bad); console.log('ZSWEEP', JSON.stringify(counts)); expect([...new Set(bad)].slice(0, 20)).toEqual([]); expect(errors).toEqual([]); };
/** The link in a fresh tab shows the same summary chips. */
async function linkBack(page, context, root) {
  const chips = p => p.locator(`${root} .vd-chip`).evaluateAll(l => l.map(c => c.textContent.replace(/\s+/g, ' ').trim())); const was = await chips(page);
  const p = await context.newPage(); await p.goto(page.url()); await settled(p); expect(await chips(p), 'a fresh tab shows the same design').toEqual(was); expect(was.length).toBeGreaterThan(1); await p.close();
}

/** The tabs with a shop of cards: bases by type chip, mods by shelf, then the price step. */
const SHOPS = [
  { name: 'Weapon', kind: 'weapon', root: '#weapon-root', type: 'wtype', base: 'wbase', step: 'wstep', shelf: 'wshelf', add: 'wadd-mod', remove: 'wremove', all: '.vd-wall-mods', last: 4, holds: [['firearm', 'melee'], ['mod']] },
  { name: 'Armour', kind: 'armor', root: '#armor-root', type: 'atype', base: 'abase', step: 'astep', shelf: 'ashelf', add: 'aadd-mod', remove: 'aremove', all: null, last: 3, holds: [['armor'], ['amod']] },
  { name: 'Book vehicle', kind: 'vehicle', mode: 'book', root: '#book-root', type: 'btype', base: 'bbase', step: 'bstep', shelf: 'bshelf', add: 'badd', remove: 'bremove', all: null, last: 3, search: '.vd-bsearch', holds: [['vehicle'], ['vmod']] },
];
for (const s of SHOPS) test(`${s.name} tab: every item, every mod, every step`, async ({ page, context }) => {
  const errors = await open(page, s.kind, s.mode);
  const counts = await page.evaluate(async s => {
    const R = document.querySelector(s.root), q = sel => R.querySelector(sel), vals = d => [...R.querySelectorAll(`[data-${d}]`)].map(e => e.getAttribute(`data-${d}`));
    const price = () => /[\d,]+\s*¥|¥\s*[\d,]+/.test(R.innerText); const seen = new Set(), added = new Set();
    for (const t of new Set(vals(s.type))) {
      await press(q(`[data-${s.step}="1"]`), 'step 1'); await press(q(`[data-${s.type}="${CSS.escape(t)}"]`), `type ${t}`);
      for (const b of new Set(vals(s.base))) { if (seen.has(b)) continue; seen.add(b);
        if (!q(`[data-${s.base}="${CSS.escape(b)}"]`)) { await press(q(`[data-${s.step}="1"]`), 'step 1'); }
        await press(q(`[data-${s.base}="${CSS.escape(b)}"]`), `pick ${b}`); if (!price()) bad.push(`${b}: no price`); }
    }
    // A type with more than 60 shows the first 60 and says to search: the rest are reached that way.
    const items = Object.entries((await (await fetch('catalogue.json')).json()).items), of = kinds => items.filter(([, i]) => kinds.includes(i.kind));
    if (s.search) for (const [ref, i] of of(s.holds[0])) { if (seen.has(ref)) continue; await press(q(`[data-${s.step}="1"]`), 'step 1'); globalThis.where = `search ${i.name}`; await redraw(() => { const e = q(s.search); e.value = i.name; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
      if (await press(q(`[data-${s.base}="${CSS.escape(ref)}"]`), `searched ${i.name}`)) { seen.add(ref); if (!price()) bad.push(`${ref}: no price`); } }
    // Every mod on the shelves, each added to the last item picked and taken out again.
    await press(q(`[data-${s.step}="2"]`), 'step 2'); if (s.all && q(s.all) && !q(s.all).checked) await press(q(s.all), 'show all');
    const shelves = [...new Set(vals(s.shelf))];
    for (const sh of shelves.length ? shelves : [null]) { if (sh !== null) await press(q(`[data-${s.shelf}="${CSS.escape(sh)}"]`), `shelf ${sh}`);
      for (const m of new Set(vals(s.add))) { if (added.has(m)) continue; added.add(m); const n = R.querySelectorAll(`[data-${s.remove}]`).length; await press(q(`[data-${s.add}="${CSS.escape(m)}"]`), `add ${m}`);
        const now = R.querySelectorAll(`[data-${s.remove}]`); if (now.length <= n) bad.push(`${m}: + Add put nothing in the cart`); else { await press(now[now.length - 1], `remove ${m}`); if (R.querySelectorAll(`[data-${s.remove}]`).length !== n) bad.push(`${m}: ✕ left it in the cart`); } } }
    const m = q(`[data-${s.add}]`); if (m) await press(m, 'one mod kept');
    for (let i = 1; i <= s.last; i++) await press(q(`[data-${s.step}="${i}"]`), `step ${i}`);
    if (!q('.vd-copy') || !q('.vd-download')) bad.push('no Copy link / Download on the last step');
    return { bases: seen.size, mods: added.size, shelves: shelves.length, all: s.holds.map(k => of(k).length) };
  }, s);
  await done(page, errors, counts); expect([counts.bases, counts.mods], 'everything in the catalogue').toEqual(counts.all); expect(counts.bases).toBeGreaterThan(50);
  await linkBack(page, context, s.root);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator(`${s.root} .vd-download`).click()]); expect(dl.suggestedFilename()).toMatch(/\.sr3e-design\.json$/);
});

test('Vehicle tab, a design from a chassis: every chassis and plant, every option and mod, every step', async ({ page, context }) => {
  const errors = await open(page, 'vehicle', 'design');
  const counts = await page.evaluate(async () => {
    const R = document.querySelector('#vehicle-root'), q = s => R.querySelector(s), vals = d => [...new Set([...R.querySelectorAll(`[data-${d}]`)].map(e => e.getAttribute(`data-${d}`)))]; const n = { chassis: 0, plants: 0, options: 0, mods: 0 };
    const cats = vals('cat');
    for (const c of cats.length ? cats : [null]) { await press(q('[data-step="1"]'), 'step 1'); if (c !== null) await press(q(`[data-cat="${CSS.escape(c)}"]`), `category ${c}`);
      for (const ch of vals('chassis')) { if (!q(`[data-chassis="${CSS.escape(ch)}"]`)) await press(q('[data-step="1"]'), 'step 1'); await press(q(`[data-chassis="${CSS.escape(ch)}"]`), `chassis ${ch}`); n.chassis++;
        for (const p of vals('plant')) { if (!q(`[data-plant="${CSS.escape(p)}"]`)) await press(q('[data-step="2"]'), 'step 2'); await press(q(`[data-plant="${CSS.escape(p)}"]`), `${ch} plant ${p}`); n.plants++; }
        await press(q('[data-step="5"]'), `${ch} step 5`); await press(q('[data-step="1"]'), 'step 1'); } }
    for (const [st, attr, key, all] of [[3, 'add-option', 'options', '.vd-all-options'], [4, 'add-mod', 'mods', '.vd-all-mods']]) { await press(q(`[data-step="${st}"]`), `step ${st}`); if (q(all) && !q(all).checked) await press(q(all), 'show all');
      const seen = new Set(), shelves = vals('shelf'); for (const sh of shelves.length ? shelves : [null]) { if (sh !== null && q(`[data-shelf="${CSS.escape(sh)}"]`)) await press(q(`[data-shelf="${CSS.escape(sh)}"]`), `shelf ${sh}`);
        for (const o of vals(attr)) { if (seen.has(o)) continue; seen.add(o); const b = q(`[data-${attr}="${CSS.escape(o)}"]`); if (!b || b.disabled) continue; const was = R.querySelectorAll('[data-remove]').length; await press(b, `add ${o}`); if (R.querySelectorAll('[data-remove]').length <= was) bad.push(`${o}: + Add put nothing in the cart`); n[key]++; if (key === 'mods' && n.mods > 25) { const x = R.querySelectorAll('[data-remove]'); await press(x[x.length - 1], `remove ${o}`); }   // a link holds 40 (GearDesign.LIMITS)
          } } }
    await press(q('[data-step="5"]'), 'step 5'); if (!q('.vd-copy')) bad.push('no Copy link'); return n;
  });
  await done(page, errors, counts); expect(counts.chassis).toBeGreaterThan(20); expect(counts.mods).toBeGreaterThan(60); await linkBack(page, context, '#vehicle-root');
});

test('Weapon tab, a gun from a frame: every frame, option and mod; Deck and Program tabs: every choice', async ({ page }) => {
  const errors = await open(page, 'weapon');
  const counts = await page.evaluate(async () => {
    const R = () => [...document.querySelectorAll('[id$="-root"]')].find(x => !x.hidden), q = s => R().querySelector(s), n = { frames: 0, ticks: 0, choices: 0 };
    const change = async (e, v, where) => { globalThis.where = where; await redraw(() => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }); look(); };
    await press(q('[data-wframe-start]'), 'from a frame');
    for (const f of [...q('[data-wf-frame]').options].map(o => o.value).filter(Boolean)) { await change(q('[data-wf-frame]'), f, `frame ${f}`); n.frames++;
      for (const a of ['wf-opt', 'wf-mod']) for (const v of [...R().querySelectorAll(`[data-${a}]`)].map(e => e.getAttribute(`data-${a}`))) { const e = q(`[data-${a}="${v}"]`); if (!e || e.disabled || e.checked) continue; await press(e, `${f}: ${v}`); n.ticks++; }
      if (!/\d¥/.test(R().innerText)) bad.push(`${f}: no price`); }
    for (const k of ['deck', 'program']) { await press(`[data-kind="${k}"]`, k); const names = R().querySelectorAll('select').length;
      const inputs = () => [...R().querySelectorAll('input[type="number"], input[type="checkbox"]')]; for (let i = 0; i < inputs().length; i++) { const e = inputs()[i]; if (e.disabled) continue; if (e.type === 'checkbox') await press(e, `${k} box ${i}`); else for (const v of [e.max || Number(e.value) + 1, e.min || 1]) await change(inputs()[i], String(v), `${k} number ${i} = ${v}`); n.choices++; }
      for (let i = 0; i < names; i++) { const e = R().querySelectorAll('select')[i]; if (!e) continue; for (const v of [...e.options].filter(o => !o.disabled).map(o => o.value).slice(0, 25)) { const now = R().querySelectorAll('select')[i]; if (now && now.value !== v && [...now.options].some(o => o.value === v)) { await change(now, v, `${k} select ${i} = ${v}`); n.choices++; } } } }
    return n;
  });
  await done(page, errors, counts); expect(counts.frames).toBeGreaterThan(5); expect(counts.ticks).toBeGreaterThan(40); expect(counts.choices).toBeGreaterThan(8);
});
