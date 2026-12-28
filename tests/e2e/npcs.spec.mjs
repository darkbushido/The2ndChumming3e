/**
 * NPCs from Mr. Johnson's Little Black Book — TODO 262 (Meet the contact), 270 (loaded guns), 272 (Metatype Shift),
 * 273 (Generic NPCs). LIVE-CHECKS.md: *Meet the contact*, *NPC loaded guns*, §74.
 *
 * The archetype is the SWAT Team Member (an ORK in the book, p.62, with guns): Body 6, Quickness 5, Strength 7,
 * Charisma 3, Intelligence 4, Willpower 5. Racial Modifications (SR3 p.56): ork +3 Body +2 Str −1 Cha −1 Int;
 * troll +5 Body −1 Qui +4 Str −2 Cha −2 Int. The expected numbers below are worked from those, not read from the code.
 *
 * The GM (janitor) creates; Player2 owns the runner whose contact it is. Unit coverage: npc-ammo, metatype-shift,
 * generic-npc, portraits tests.
 */
import { test, expect } from './fixtures.mjs';
import { createTestActor, deleteActors, sweepTestActors, fireAndForget } from './foundry.mjs';

const PACK = 'The2ndChumming3e.sr3e-mr-johnsons-contacts';
const SWAT = `Compendium.${PACK}.Actor.vXzh7aisKArLKvJ8`;
const RUNNER = '__TEST NPC Runner';
const MET    = '__TEST NPC Met';
const BOOK = { body: 6, quickness: 5, strength: 7, charisma: 3, intelligence: 4, willpower: 5 };
const AS_HUMAN = { body: 3, quickness: 5, strength: 5, charisma: 4, intelligence: 5, willpower: 5 };
const AS_TROLL = { body: 8, quickness: 4, strength: 9, charisma: 2, intelligence: 3, willpower: 5 };
const ATTRS = Object.keys(BOOK);

const dialog = (page, title) => page.locator('.application.dialog').filter({ has: page.locator('.window-title', { hasText: title }) }).last();

/** Set a world setting from the GM page and return what it was. */
const setSetting = (page, key, value) => page.evaluate(async ([k, v]) => {
  const was = game.settings.get('The2ndChumming3e', k);
  await game.settings.set('The2ndChumming3e', k, v);
  return was;
}, [key, value]);

/** Base attributes of an actor (by uuid). */
const attrsOf = (page, uuid) => page.evaluate(async ([u, keys]) => {
  const a = await fromUuid(u);
  return { meta: a.system.metatype, ...Object.fromEntries(keys.map(k => [k, a.system.attributes[k].base])) };
}, [uuid, ATTRS]);

/** Open Meet the contact on SWAT for the runner's contact, pick a metatype, name it, return { warn, npc uuid }. */
async function meet(gm, { metatype, name }) {
  await fireAndForget(gm, `const r = game.actors.getName(${JSON.stringify(RUNNER)}); const c = r.items.find(i => i.type === 'contact');
    window.__meetResult = await game.sr3e.SR3EMeetContact.open({ archetypeUuid: ${JSON.stringify(SWAT)}, contact: c });`);
  const dlg = dialog(gm, 'Meet the contact');
  await dlg.waitFor({ state: 'visible', timeout: 30_000 });
  const initial = await dlg.evaluate(d => ({ meta: d.querySelector('#meet-meta').value, warnHidden: d.querySelector('#meet-warn').hidden,
    name: d.querySelector('#meet-name').value }));
  if (metatype) await dlg.evaluate((d, m) => { const s = d.querySelector('#meet-meta'); s.value = m; s.dispatchEvent(new Event('change')); }, metatype);
  const warn = await dlg.evaluate(d => (d.querySelector('#meet-warn').hidden ? null : d.querySelector('#meet-warn').textContent.trim()));
  await dlg.locator('#meet-name').fill(name);
  await dlg.getByRole('button', { name: /Create NPC/i }).click();
  const uuid = await gm.waitForFunction(() => window.__meetResult?.uuid ?? null, null, { timeout: 30_000 }).then(h => h.jsonValue());
  await gm.evaluate(() => { delete window.__meetResult; for (const w of Object.values(ui.windows)) if (w.document?.name?.startsWith('__TEST')) w.close(); });
  return { initial, warn, uuid };
}

test.describe('NPCs from the Little Black Book (TODO 262, 270, 272, 273)', () => {
  let created = [];
  let trackWas = null;

  test.beforeEach(async ({ janitor }) => {
    await sweepTestActors(janitor.page);
    created = [];
    const runner = await createTestActor(janitor.page, { name: RUNNER, ownerUserName: 'Player2', withToken: false,
      items: [{ name: 'Fixer Contact', type: 'contact', img: 'icons/svg/mystery-man.svg', system: { archetypeUuid: SWAT, archetype: 'SWAT Team Member' } }] });
    created.push(runner.id);
  });

  test.afterEach(async ({ janitor }) => {
    if (trackWas !== null) { await setSetting(janitor.page, 'trackAmmo', trackWas); trackWas = null; }
    await janitor.page.evaluate(async () => {
      for (const s of game.scenes) {
        const doomed = s.tokens.filter(t => (t.name ?? '').startsWith('__TEST') || (t.actor?.name ?? '').startsWith('__TEST')).map(t => t.id);
        if (doomed.length) await s.deleteEmbeddedDocuments('Token', doomed);
      }
      for (const app of foundry.applications.instances.values()) if (app.constructor.name === 'DialogV2') app.close();
    }).catch(() => {});
    await deleteActors(janitor.page, created);
    await sweepTestActors(janitor.page);
  });

  test('Meet the contact: GM-only 🎲, a named NPC on the contact, the book\'s race restated (262, 272)', async ({ janitor, player2 }) => {
    const gm = janitor.page, p2 = player2.page;

    // 🎲 on the Contacts tab for the GM only.
    const hasDice = page => page.evaluate(async n => {
      const a = game.actors.getName(n); await a.sheet.render(true);
      for (let i = 0; i < 50 && !a.sheet.element; i++) await new Promise(r => setTimeout(r, 100));
      const v = !!a.sheet.element.querySelector('[data-action="meetContact"]'); await a.sheet.close(); return v;
    }, RUNNER);
    expect(await hasDice(gm), 'the GM sees 🎲').toBe(true);
    expect(await hasDice(p2), 'the player does not').toBe(false);

    // Cancel writes nothing.
    const before = await gm.evaluate(() => game.actors.size);
    await fireAndForget(gm, `const c = game.actors.getName(${JSON.stringify(RUNNER)}).items.find(i => i.type === 'contact');
      await game.sr3e.SR3EMeetContact.open({ archetypeUuid: ${JSON.stringify(SWAT)}, contact: c });`);
    const d0 = dialog(gm, 'Meet the contact');
    await d0.waitFor({ state: 'visible', timeout: 30_000 });
    await d0.getByRole('button', { name: /Cancel/i }).click();
    await gm.waitForTimeout(1000);
    expect(await gm.evaluate(() => game.actors.size), 'Cancel creates nothing').toBe(before);

    // The book's own metatype: no amber line, the book's numbers.
    const same = await meet(gm, { metatype: null, name: `${MET} Ork` });
    created.push(same.uuid.split('.').pop());
    expect(same.initial.meta, 'the book\'s metatype preselected').toBe('ork');
    expect(same.initial.warnHidden, 'no amber line for the book\'s race').toBe(true);
    expect(same.initial.name.length, 'a name is rolled').toBeGreaterThan(0);
    expect(await attrsOf(gm, same.uuid)).toEqual({ meta: 'ork', ...BOOK });

    // Human: the amber line says what changes, and the NPC carries it.
    const human = await meet(gm, { metatype: 'human', name: `${MET} Human` });
    created.push(human.uuid.split('.').pop());
    expect(human.warn, 'the amber line').toMatch(/^Stats are adjusted from the book's ork to human \(SR3 p\.56\): .*Body 6 → 3/);
    const npc = await gm.evaluate(async u => { const a = await fromUuid(u);
      return { name: a.name, token: a.prototypeToken.name, pack: !!a.pack, template: !!a.getFlag('The2ndChumming3e', 'isTemplate'),
        essence: a.system.attributes.essence.base, skills: a.items.filter(i => i.type === 'skill').map(i => `${i.name}:${i.system.rating}`).sort() }; }, human.uuid);
    expect(await attrsOf(gm, human.uuid), 'Metatype Shift ork → human').toEqual({ meta: 'human', ...AS_HUMAN });
    expect([npc.name, npc.token, npc.pack, npc.template], 'a live world actor with the rolled name on actor and token').toEqual([`${MET} Human`, `${MET} Human`, false, false]);
    const bookSkills = await gm.evaluate(async u => (await fromUuid(u)).items.filter(i => i.type === 'skill').map(i => `${i.name}:${i.system.rating}`).sort(), SWAT);
    expect(npc.skills, 'skills unchanged').toEqual(bookSkills);

    // The contact points at the NPC and carries its name; the player sees it.
    const contact = await p2.evaluate(n => { const c = game.actors.getName(n).items.find(i => i.type === 'contact');
      return { name: c.name, npc: c.system.npcUuid }; }, RUNNER);
    expect(contact, 'the player sees the new name on the contact').toEqual({ name: `${MET} Human`, npc: human.uuid });
  });

  test('a met NPC starts with loaded guns and 3–6 reloads; a copy gets nothing extra; off → nothing (270)', async ({ janitor }) => {
    const gm = janitor.page;
    trackWas = await setSetting(gm, 'trackAmmo', true);

    const { uuid } = await meet(gm, { metatype: null, name: `${MET} Armed` });
    created.push(uuid.split('.').pop());
    const kit = () => gm.evaluate(async u => {
      const a = await fromUuid(u);
      return { guns: a.items.filter(i => i.type === 'firearm').map(i => ({ id: i.id, name: i.name, ammo: i.system.ammunition,
        cat: i.system.category, rounds: i.system.loadedRounds, type: i.system.loadedAmmoType })),
        ammo: a.items.filter(i => i.type === 'ammunition').map(i => ({ name: i.name, reloads: i.system.reloads, rounds: i.system.rounds,
          per: i.system.roundsPerReload, counted: i.system.countedIn, cls: i.system.gunClass })) };
    }, uuid);
    // `await` the hook's two writes.
    await expect.poll(async () => (await kit()).ammo.length, { message: 'ammunition is given', timeout: 20_000 }).toBeGreaterThan(0);
    const k = await kit();
    const loaded = k.guns.filter(g => g.rounds > 0);
    expect(loaded.length, 'the SWAT member carries guns').toBeGreaterThan(0);
    for (const g of loaded) {
      expect(g.type, `${g.name} loaded with Regular`).toBe('regular');
      expect(g.rounds, `${g.name}: a full magazine`).toBe(parseInt(g.ammo));
      const box = k.ammo.filter(a => a.name.startsWith(`${g.name} — `));
      expect(box.length, `${g.name}: one ammunition item named for it`).toBe(1);
      const n = box[0].counted === 'reloads' ? box[0].reloads : box[0].rounds / g.rounds;
      expect(n, `${g.name}: 3–6 reloads`).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(6);
    }

    // ↻ Reload offers the gun its own stock, not another gun's.
    if (loaded.length > 1) {
      const [g] = loaded;
      await gm.evaluate(async ([u, id]) => { const a = await fromUuid(u); await a.items.get(id).update({ 'system.loadedRounds': 0 }); }, [uuid, g.id]);
      await fireAndForget(gm, `const a = await fromUuid(${JSON.stringify(uuid)}); await a.items.get(${JSON.stringify(g.id)}).reload();`);
      const sel = gm.locator('.application.dialog').filter({ has: gm.locator('#reload-select') }).last();
      await sel.waitFor({ state: 'visible', timeout: 20_000 });
      const offered = await sel.evaluate(d => [...d.querySelectorAll('#reload-select option')].map(o => o.textContent));
      expect(offered.some(t => t.startsWith(`${g.name} — `)), 'its own stock is offered').toBe(true);
      const others = loaded.slice(1).filter(o => o.cat !== g.cat);
      for (const o of others) expect(offered.some(t => t.startsWith(`${o.name} — `)), `${o.name}'s stock is not`).toBe(false);
      await sel.getByRole('button', { name: /Cancel/i }).click();
    }

    // A copy of that actor (deploying it) gets nothing extra.
    const copy = await gm.evaluate(async u => {
      const src = await fromUuid(u);
      const r = await game.sr3e.SR3EQuery.asGM('sr3e.actor.create', { fromActorId: src.id, name: '__TEST NPC Copy' });
      const a = await fromUuid(r.uuid);
      await new Promise(res => setTimeout(res, 1500));
      return { id: a.id, ammo: a.items.filter(i => i.type === 'ammunition').length, srcAmmo: src.items.filter(i => i.type === 'ammunition').length };
    }, uuid);
    created.push(copy.id);
    expect(copy.ammo, 'a copy keeps the same ammunition, nothing added').toBe(copy.srcAmmo);

    // With tracking off: no ammunition, guns as the book has them.
    await setSetting(gm, 'trackAmmo', false);
    const off = await meet(gm, { metatype: null, name: `${MET} Unarmed` });
    created.push(off.uuid.split('.').pop());
    await gm.waitForTimeout(1500);
    const offKit = await gm.evaluate(async ([u, book]) => {
      const a = await fromUuid(u), b = await fromUuid(book);
      const rounds = x => x.items.filter(i => i.type === 'firearm').map(i => `${i.name}:${i.system.loadedRounds ?? 0}`).sort();
      return { ammo: a.items.filter(i => i.type === 'ammunition').length, guns: rounds(a), book: rounds(b) };
    }, [off.uuid, SWAT]);
    expect(offKit.ammo, 'no ammunition when tracking is off').toBe(0);
    expect(offKit.guns, 'guns unchanged').toEqual(offKit.book);
  });

  test('the sample characters pack keeps its own ammunition on import (270)', async ({ janitor }) => {
    const gm = janitor.page;
    trackWas = await setSetting(gm, 'trackAmmo', true);
    const res = await gm.evaluate(async () => {
      const pack = game.packs.get('The2ndChumming3e.sr3e-sr3-archetypes');
      if (!pack) return { error: 'no sample characters pack' };
      const idx = await pack.getIndex();
      const e = idx.find(x => x.name === 'The Mercenary') ?? idx.contents?.[0];
      const src = await pack.getDocument(e._id);
      const r = await game.sr3e.SR3EQuery.asGM('sr3e.actor.create', { source: `${pack.collection}|${e._id}`, name: '__TEST NPC Merc' });
      await new Promise(res => setTimeout(res, 1500));
      const a = await fromUuid(r.uuid);
      const sig = x => x.items.filter(i => ['ammunition', 'firearm'].includes(i.type))
        .map(i => `${i.type}:${i.name}:${i.system.loadedRounds ?? ''}:${i.system.reloads ?? ''}:${i.system.rounds ?? ''}`).sort();
      return { id: a.id, mine: sig(a), book: sig(src) };
    });
    expect(res.error ?? null).toBeNull();
    created.push(res.id);
    expect(res.mine, 'imported exactly as the pack has it').toEqual(res.book);
  });

  test('Generic NPC: unlinked, live, every token rolled from the mix, the sidebar actor untouched (273)', async ({ janitor }) => {
    const gm = janitor.page;
    test.skip(!(await gm.evaluate(() => !!game.scenes.active)), 'no active scene');
    test.skip(!(await gm.evaluate(() => game.users.activeGM?.isSelf)), 'the token hook runs on the ACTIVE GM; this client is not it');

    await fireAndForget(gm, `window.__gen = await game.sr3e.SR3EGenericNpc.create({ archetypeUuid: ${JSON.stringify(SWAT)} });`);
    const dlg = dialog(gm, 'Generic NPC');
    await dlg.waitFor({ state: 'visible', timeout: 30_000 });
    expect(await dlg.evaluate(d => d.querySelector('input[name="gen-mix"]:checked').value), 'Seattle mix preselected').toBe('seattle');
    // A custom mix of troll 1: typing switches the radio to Custom.
    await dlg.evaluate(d => {
      for (const i of d.querySelectorAll('[data-race]')) { i.value = i.dataset.race === 'troll' ? '1' : '0'; i.dispatchEvent(new Event('input')); }
    });
    expect(await dlg.evaluate(d => d.querySelector('input[name="gen-mix"]:checked').value), 'typing switches to Custom').toBe('custom');
    await dlg.getByRole('button', { name: /Make generic/i }).click();
    const id = await gm.waitForFunction(() => window.__gen?.id ?? null, null, { timeout: 30_000 }).then(h => h.jsonValue());
    created.push(id);
    // Rename for the sweep.
    await gm.evaluate(async i => { delete window.__gen; await game.actors.get(i).update({ name: '__TEST NPC Generic', 'prototypeToken.name': '__TEST NPC Generic' }); }, id);

    const proto = await gm.evaluate(i => { const a = game.actors.get(i); const p = a.prototypeToken;
      return { link: p.actorLink, num: p.appendNumber, ring: p.ring?.enabled ?? p.texture?.ring?.enabled, sight: p.sight.enabled,
        flag: a.getFlag('The2ndChumming3e', 'genericNpc'), template: !!a.getFlag('The2ndChumming3e', 'isTemplate'),
        live: game.sr3e.isLiveActor(a) }; }, id);
    expect(proto.link, 'prototype token unlinked').toBe(false);
    expect(proto.num, 'numbered').toBe(true);
    expect(proto.sight, 'vision on').toBe(true);
    expect(proto.flag?.mix?.troll, 'the mix is stored').toBeGreaterThan(0);
    expect([proto.template, proto.live], 'not a template — it appears in target lists').toEqual([false, true]);

    // Three tokens: each a troll with the book's stats restated; the sidebar actor stays the book's ork.
    const toks = await gm.evaluate(async i => {
      const a = game.actors.get(i);
      const s = game.scenes.active;
      const data = [];
      for (let k = 0; k < 3; k++) data.push((await a.getTokenDocument({ x: 1200 + k * 100, y: 1300 })).toObject());
      const made = await s.createEmbeddedDocuments('Token', data);
      return made.map(t => t.id);
    }, id);
    const tokState = () => gm.evaluate(([ids, keys]) => ids.map(t => { const a = game.scenes.active.tokens.get(t).actor;
      return { meta: a.system.metatype, ...Object.fromEntries(keys.map(k => [k, a.system.attributes[k].base])), phys: a.system.wounds.physical.value }; }), [toks, ATTRS]);
    for (const t of await tokState()) {
      const { phys: _p, ...stats } = t;
      expect(stats, 'each token is a troll restated from the book\'s ork').toEqual({ meta: 'troll', ...AS_TROLL });
    }
    expect(await gm.evaluate(([i, keys]) => { const a = game.actors.get(i);
      return { meta: a.system.metatype, ...Object.fromEntries(keys.map(k => [k, a.system.attributes[k].base])) }; }, [id, ATTRS]),
    'the sidebar actor is untouched').toEqual({ meta: 'ork', ...BOOK });

    // Wounding one token touches nobody else (TODO 260).
    await gm.evaluate(t => game.scenes.active.tokens.get(t).actor.update({ 'system.wounds.physical.value': 4 }), toks[0]);
    const wounds = (await tokState()).map(t => t.phys);
    expect(wounds, 'only the wounded token').toEqual([4, 0, 0]);
    expect(await gm.evaluate(i => game.actors.get(i).system.wounds.physical.value, id), 'nor the sidebar actor').toBe(0);

    // A LINKED token of it is not rolled.
    const linked = await gm.evaluate(async i => {
      const a = game.actors.get(i);
      const d = (await a.getTokenDocument({ x: 1600, y: 1300 })).toObject();
      const [t] = await game.scenes.active.createEmbeddedDocuments('Token', [{ ...d, actorLink: true }]);
      return t.actor.system.metatype;
    }, id);
    expect(linked, 'a linked token is the sidebar actor, not rolled').toBe('ork');
  });

  test('Generic NPC with the Seattle mix: races only from the mix, each restated for its own race (273)', async ({ janitor }) => {
    const gm = janitor.page;
    test.skip(!(await gm.evaluate(() => !!game.scenes.active)), 'no active scene');
    test.skip(!(await gm.evaluate(() => game.users.activeGM?.isSelf)), 'the token hook runs on the ACTIVE GM; this client is not it');
    const res = await gm.evaluate(async ([book, keys]) => {
      const r = await game.sr3e.SR3EQuery.asGM('sr3e.actor.create', { source: `The2ndChumming3e.sr3e-mr-johnsons-contacts|vXzh7aisKArLKvJ8`, name: '__TEST NPC Seattle' });
      const a = await fromUuid(r.uuid);
      await a.update({ 'flags.The2ndChumming3e.genericNpc': { mix: 'seattle' }, 'flags.The2ndChumming3e.isTemplate': false,
        prototypeToken: { actorLink: false, name: '__TEST NPC Seattle' } });
      const data = [];
      for (let k = 0; k < 12; k++) data.push((await a.getTokenDocument({ x: 1000 + (k % 6) * 100, y: 1500 + Math.floor(k / 6) * 100 })).toObject());
      const made = await game.scenes.active.createEmbeddedDocuments('Token', data);
      return { id: a.id, toks: made.map(t => { const x = t.actor;
        return { meta: x.system.metatype, ...Object.fromEntries(keys.map(k2 => [k2, x.system.attributes[k2].base])) }; }) };
    }, [BOOK, ATTRS]);
    created.push(res.id);
    // SR3 p.56 modifiers, worked by hand: off the ork, on the new race.
    const MOD = { human: {}, ork: { body: 3, strength: 2, charisma: -1, intelligence: -1 },
      troll: { body: 5, quickness: -1, strength: 4, charisma: -2, intelligence: -2 },
      elf: { quickness: 1, charisma: 2 }, dwarf: { body: 1, strength: 2, willpower: 1 } };
    for (const t of res.toks) {
      expect(Object.keys(MOD), 'a race from the mix').toContain(t.meta);
      const want = Object.fromEntries(ATTRS.map(k => [k, Math.max(1, BOOK[k] - (MOD.ork[k] ?? 0) + (MOD[t.meta][k] ?? 0))]));
      const { meta: _m, ...got } = t;
      expect(got, `a ${t.meta} restated from the book's ork`).toEqual(want);
    }
  });
});
