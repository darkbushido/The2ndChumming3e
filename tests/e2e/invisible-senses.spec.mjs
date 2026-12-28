/**
 * Who sees the invisible on the map — LIVE-CHECKS.md §179 (SR3 p.195; M&M pp.18, 75, 79): every kind of eye against Invisibility, Improved Invisibility and both
 * Silences, on a throwaway lit scene. The shots and blows are in `spells-in-fights.spec.mjs`.
 */
import { test, expect } from './fixtures.mjs';
import { deleteActors } from './foundry.mjs';

const SCENE = '__TEST Unseen', SAM = '__TEST Unseen Sam', MAGE = '__TEST Unseen Mage', BOX = '__TEST Unseen Van';
const V = { troll: '__TEST Eye Troll', drone: '__TEST Eye Drone', cyber: '__TEST Eye Samurai', goggle: '__TEST Eye Goggles', dual: '__TEST Eye Dual', ultra: '__TEST Eye Ultrasound', usgog: '__TEST Eye US Goggles', heat: '__TEST Eye Thermosense' };

test('every sense against both invisibilities and both Silences (SR3 p.195; M&M pp.18, 75, 79)', async ({ janitor }) => {
  test.setTimeout(240_000);
  const gm = janitor.page; gm.setDefaultTimeout(20_000); let ids = [], prev = null;
  try {
    ({ ids, prev } = await gm.evaluate(async ({ V, SAM, MAGE, BOX, SCENE }) => {
      const prev = canvas.scene?.id ?? null; for (const n of [...Object.values(V), SAM, MAGE, BOX]) await game.actors.getName(n)?.delete(); await game.scenes.getName(SCENE)?.delete();
      const S = game.system.id, magic = { attributes: { magic: { base: 6 } } }, worn = { [S]: { worn: true } }; const mk = (name, system = {}, items = [], type = 'character') => ({ name, type, system: type === 'vehicle' ? system : { metatype: 'Human', ...system }, items });
      const made = await Actor.createDocuments([mk(MAGE, magic), mk(SAM), mk(BOX, {}, [], 'vehicle'), mk(V.troll, { metatype: 'Troll' }), mk(V.drone, {}, [], 'vehicle'), mk(V.cyber, {}, [{ name: 'Cybereyes', type: 'cyberware' }]), mk(V.goggle, {}, [{ name: 'Goggles (Thermographic Vision)', type: 'gear', flags: worn }]),
        mk(V.dual, magic), mk(V.ultra, {}, [{ name: 'Eyes, Ultrasound', type: 'cyberware' }]), mk(V.usgog, {}, [{ name: 'Ultrasound Goggles', type: 'gear', flags: worn }]), mk(V.heat, {}, [{ name: 'Thermosense Organs', type: 'bioware' }])]);
      const scene = await Scene.create({ name: SCENE, ownership: { default: 0 }, width: 4000, height: 1200, padding: 0, grid: { type: 1, size: 50, distance: 1, units: 'm' }, tokenVision: true, fog: { exploration: false }, environment: { darknessLevel: 0, globalLight: { enabled: true } } });
      const toks = []; for (const [i, a] of made.entries()) toks.push((await a.getTokenDocument({ x: a.name === SAM ? 500 : a.name === BOX ? 550 : a.name === MAGE ? 100 : 600, y: a.name === SAM ? 500 : a.name === BOX ? 700 : 100 + i * 70, actorLink: a.type !== 'vehicle', sight: { enabled: true, range: 0 } })).toObject());
      await scene.createEmbeddedDocuments('Token', toks); await scene.view(); for (const a of made) await game.sr3e.SR3ESenses.apply(a); await game.actors.getName(V.dual).update({ 'system.astralMode': 'dual' }); return { ids: made.map(a => a.id), prev };
    }, { V, SAM, MAGE, BOX, SCENE }));
    await gm.waitForFunction(({ n, u }) => { const m = x => canvas.scene.tokens.find(t => t.name === x); return m(n)?.sight.visionMode === 'sr3eAstral' && m(u)?.detectionModes?.sr3eUltrasound?.enabled; }, { n: V.dual, u: V.usgog });
    /** Which viewers see `who`, one controlled at a time. */
    const seen = (who, only = Object.keys(V)) => gm.evaluate(async ({ V, who, only }) => { const find = n => canvas.tokens.placeables.find(t => t.document.name === n); const out = []; for (const k of only) { find(V[k]).control({ releaseOthers: true }); canvas.perception.update({ initializeVision: true, refreshVision: true }); await new Promise(r => setTimeout(r, 200)); if (!canvas.effects.visionSources.size) out.push(`${k}: no sight`); if (canvas.visibility.testVisibility(find(who).center, { object: find(who) })) out.push(k); } canvas.tokens.releaseAll(); return out; }, { V, who, only });
    /** The mage holds exactly these on `who`; wait for its statuses. */
    const status = who => gm.evaluate(n => { const s = canvas.scene.tokens.find(t => t.name === n).actor.statuses; return ['invisible', 'sr3e-improved-invisible', 'sr3e-silenced', 'sr3e-silenced-physical'].filter(x => s.has(x)); }, who);
    const hold = async (who, names, want) => { await gm.evaluate(async ({ m, who, names }) => { const a = game.actors.getName(m); await a.update({ 'system.sustainedSpells': [] }); for (const n of names) await a.sustainSpell({ name: n, force: 4, target: who }); }, { m: MAGE, who, names }); await expect.poll(() => status(who), { timeout: 15_000 }).toEqual(want); };
    const all = Object.keys(V);
    expect(await seen(SAM), 'nobody hidden: all see').toEqual(all);
    await hold(SAM, ['Invisibility'], ['invisible']); let got = await seen(SAM); console.log('PLAIN', got.join()); expect(got).toEqual(['drone', 'cyber', 'goggle', 'dual', 'ultra', 'usgog', 'heat']);
    await hold(SAM, ['Improved Invisibility'], ['invisible', 'sr3e-improved-invisible']); got = await seen(SAM); console.log('IMPROVED', got.join()); expect(got).toEqual(['dual', 'ultra', 'usgog', 'heat']);

    // Thermosense ends at 10 m, ultrasound at 50 m; the reach is the token's own to edit.
    const move = async x => { await gm.evaluate(async ({ n, x }) => { await canvas.scene.tokens.find(t => t.name === n).update({ x }, { animate: false, movement: { method: 'config' } }); await new Promise(r => setTimeout(r, 300)); }, { n: SAM, x }); };
    await move(1400); got = await seen(SAM, ['heat', 'ultra', 'dual']); console.log('16M', got.join()); expect(got).toEqual(['ultra', 'dual']); await move(3500); got = await seen(SAM, ['heat', 'ultra', 'dual']); console.log('58M', got.join()); expect(got).toEqual(['dual']); await move(500);
    const cfg = await gm.evaluate(async ({ n }) => { const d = canvas.scene.tokens.find(t => t.name === n); await d.sheet.render({ force: true }); await new Promise(r => setTimeout(r, 500)); const e = d.sheet.element; const html = e.textContent + [...e.querySelectorAll('select')].map(s => s.selectedOptions[0]?.textContent).join(' '); await d.sheet.close(); const before = d.detectionModes.sr3eThermosense.range; await d.update({ 'detectionModes.sr3eThermosense.range': 3 }); await game.sr3e.SR3ESenses.apply(d.actor); return { listed: /Thermosense \(SR3\)/.test(html), before, after: d.detectionModes.sr3eThermosense.range }; }, { n: V.heat }); console.log('CONFIG', JSON.stringify(cfg)); expect(cfg).toEqual({ listed: true, before: 10, after: 3 });

    // A van has no aura: under Improved the aura-sighted lose it.
    expect(await seen(BOX, ['dual', 'cyber'])).toEqual(['dual', 'cyber']); await hold(SAM, [], []); await hold(BOX, ['Improved Invisibility'], ['invisible', 'sr3e-improved-invisible']); expect(await seen(BOX, ['dual', 'cyber', 'ultra'])).toEqual(['ultra']); await hold(BOX, [], []);

    // Silence: the physical spell fools all ultrasound, the mana one only what was bought with Essence.
    await hold(SAM, ['Improved Invisibility', 'Silence'], ['invisible', 'sr3e-improved-invisible', 'sr3e-silenced', 'sr3e-silenced-physical']); expect(await seen(SAM, ['ultra', 'usgog', 'dual'])).toEqual(['dual']);
    await hold(SAM, ['Improved Invisibility', 'Mana Silence'], ['invisible', 'sr3e-improved-invisible', 'sr3e-silenced']); expect(await seen(SAM, ['ultra', 'usgog'])).toEqual(['usgog']); await hold(SAM, [], []); expect(await seen(SAM, ['ultra', 'usgog', 'troll'])).toEqual(['troll', 'ultra', 'usgog'].sort((a, b) => ['ultra', 'usgog', 'troll'].indexOf(a) - ['ultra', 'usgog', 'troll'].indexOf(b)));
  } finally {
    await gm.evaluate(async ({ SCENE, prev }) => { if (prev) await game.scenes.get(prev)?.view(); await game.scenes.getName(SCENE)?.delete(); }, { SCENE, prev }); await deleteActors(gm, ids);
  }
});
