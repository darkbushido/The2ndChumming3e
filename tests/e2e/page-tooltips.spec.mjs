/** TODO 438 — the book and page in the sheets' tooltips, on rendered sheets (LIVE-CHECKS.md §245). */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, closeDialogs } from './foundry.mjs';

test.describe('book pages in tooltips', () => {
  let created = [];
  test.beforeEach(async ({ janitor }) => { await closeDialogs(janitor.page); await sweepTestActors(janitor.page); created = []; });
  test.afterEach(async ({ janitor }) => { await janitor.page.evaluate(async ids => { for (const i of ids) await game.actors.get(i)?.sheet?.close({ animate: false }); }, created); await deleteActors(janitor.page, created); await sweepTestActors(janitor.page); });

  test('each control names its page once, before and after an edit; Edit, Delete and the tabs name none', async ({ janitor }) => {
    const gm = janitor.page;
    const hero = await createTestActor(gm, { name: '__TEST Tooltip Hero', ownerUserName: null, withToken: false, system: { attributes: { body: { base: 4 }, quickness: { base: 5 }, intelligence: { base: 5 }, willpower: { base: 5 } } }, items: [
      { name: 'Pistols', type: 'skill', system: { rating: 4, linkedAttribute: 'quickness' } }, { name: 'Test Pistol', type: 'firearm', system: { damage: '9M', category: 'HPist', mode: 'SA', ammunition: '15(c)', loadedRounds: 15, ready: true } }] });
    created = [hero.id];
    const extra = await gm.evaluate(async () => { const out = []; for (const [name, type] of [['Car', 'vehicle'], ['Host', 'host'], ['Agent', 'agent'], ['IC', 'ic'], ['Ward', 'ward']]) { try { out.push([type, (await Actor.create({ name: `__TEST Tooltip ${name}`, type })).id]); } catch (e) { out.push([type, null, String(e)]); } } return out; });
    created.push(...extra.map(e => e[1]).filter(Boolean)); console.log('MADE', JSON.stringify(extra));
    const read = id => gm.evaluate(async id => { const a = game.actors.get(id); await a.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 500)); const out = {};
      for (const el of a.sheet.element.querySelectorAll('[data-action], h3, h4, .section-hdr')) { const k = el.dataset.action ?? `# ${el.textContent.trim().slice(0, 24)}`; const both = [el.dataset.tooltip, el.getAttribute('title')].filter(Boolean); (out[k] ??= []).push(both); }
      return out; }, id);
    const cites = t => (t.match(/\bpp?\.\s?\d/g) ?? []).length;
    const check = got => { for (const [k, list] of Object.entries(got)) for (const both of list) { if (both.length > 1) expect(both.filter(x => cites(x)).length, `${k}: one tooltip cites`).toBeLessThan(2); } };
    const first = await read(hero.id); check(first);
    const show = (got, keys) => Object.fromEntries(keys.map(k => [k, got[k]?.[0]])); console.log('HERO', JSON.stringify(show(first, Object.keys(first))).slice(0, 5500));
    await gm.evaluate(i => game.actors.get(i).items.getName('Test Pistol').update({ 'system.ready': true }), hero.id); Object.assign(first, await read(hero.id));
    const firearms = Object.entries(first).find(([k]) => /^# .*Firearms/.test(k)); expect(firearms?.[1][0].join(' '), 'a heading behind its drag handle').toMatch(/SR3 pp\.114-117/);
    for (const [k, re] of [['rollAttr', /SR3 pp\.38-39/], ['rollSkill', /SR3 pp\.84-85/], ['rollWeapon', /SR3 pp\.109-114/], ['rollInitiative', /SR3 pp\.100-102/]]) expect(first[k]?.[0]?.join(' '), k).toMatch(re);
    for (const k of Object.keys(first).filter(k => /^(edit|delete|switchTab|tab)/i.test(k))) for (const b of first[k]) expect(cites(b.join(' ')), k).toBe(0);
    await gm.evaluate(i => game.actors.get(i).update({ 'system.attributes.body.base': 6 }), hero.id); const again = await read(hero.id);
    for (const k of ['rollAttr', 'rollSkill', 'rollWeapon', 'rollInitiative']) expect(again[k], `${k} after a re-render`).toEqual(first[k]);
    for (const [type, id] of extra) if (id) { const got = await read(id); check(got); const cited = Object.entries(got).flatMap(([k, l]) => l.map(b => [k, b.join(' | ')])).filter(([, t]) => cites(t)); console.log('SHEET', type, JSON.stringify(cited.slice(0, 4))); expect(cited.length, `${type} sheet cites a page`).toBeGreaterThan(0); }
  });
});
