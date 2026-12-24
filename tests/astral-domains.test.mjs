/**
 * Astral projection and nature-spirit domains · SR3 pp.172-174, 184, 186. TODO 371.
 */
import { readSource } from './helpers/source.mjs';
import { readFileSync } from 'node:fs';
import { AstralProjection } from '../scripts/data/astral-projection.mjs';
import { SpiritDomains } from '../scripts/data/spirit-domains.mjs';
import { ActionEconomy } from '../scripts/data/action-economy.mjs';

export const name = 'astral-domains';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  /* ── Leaving and returning (p.172) ─────────────────────────────────────────────── */
  t.is('into astral is leaving', AstralProjection.transition('', 'astral'), 'leave');
  t.is('dual → astral is leaving', AstralProjection.transition('dual', 'astral'), 'leave');
  t.is('astral → anything is returning', AstralProjection.transition('astral', ''), 'return');
  t.is('perceiving is not projecting', AstralProjection.transition('', 'dual'), null);
  t.is('no change while projecting', AstralProjection.transition('astral', 'astral'), null);
  t.is('each is a Complex Action', ActionEconomy.ACTIONS.astralProjection.cost, 'complex');

  /* ── The body's Essence (p.173) ────────────────────────────────────────────────── */
  t.is('one Essence a whole hour', AstralProjection.bodyEssence(5.2, 2), 3.2);
  t.is('a part hour costs nothing', AstralProjection.bodyEssence(5.2, 0.9), 5.2);
  t.is('never below 0', AstralProjection.bodyEssence(2, 9), 0);
  t.ok('alive with any left', !AstralProjection.isDead(5.2, 5));
  t.ok('dead at 0', AstralProjection.isDead(6, 6));
  t.ok('not dead before a full hour', !AstralProjection.isDead(0, 0));
  t.is('the count steps up', AstralProjection.stepHours(1, 1), 2);
  t.is('and never below 0', AstralProjection.stepHours(0, -1), 0);
  t.is('recovers what was lost', AstralProjection.recovery(5.2, 2).points, 2);
  t.is('never more than the body had', AstralProjection.recovery(0.5, 3).points, 0.5);
  t.is('one point a minute, rounded up', AstralProjection.recovery(0.5, 3).minutes, 1);

  /* ── Movement (p.173) ──────────────────────────────────────────────────────────── */
  const m = AstralProjection.movement({ intelligence: 5, magic: 6 });
  t.is('normal Int × 4 m', m.normalMetres, 20);
  t.is('fast Magic km a turn', m.fastKm, 6);
  t.is('about Magic × 1,000 km/h', m.fastKmh, 6000);
  t.ok('the return card warns of two passes', /two Initiative Passes/.test(AstralProjection.returnText({ essence: 6, hours: 0 })));
  t.ok('the leave card says Exclusive', /Exclusive Complex Action/.test(AstralProjection.leaveText({ essence: 6, intelligence: 3, magic: 6 })));

  /* ── Domains (p.184) ───────────────────────────────────────────────────────────── */
  t.is('every nature spirit has its own domain', new Set(SpiritDomains.list().map(d => d.domain)).size, SpiritDomains.list().length);
  t.is('hearth spirit lives at Home', SpiritDomains.domainOf('hearth_spirit'), 'Home');
  t.is('an elemental has none', SpiritDomains.domainOf('fire_elemental'), null);
  t.is('domain → type', SpiritDomains.typeFor('Forest'), 'forest_spirit');

  const warn = o => SpiritDomains.summonWarnings({ category: 'nature', typeKey: 'forest_spirit', ...o });
  t.is('in the domain: nothing to say', warn({ currentDomain: 'Forest' }).length, 0);
  t.is('domain not set: nothing to say', warn({ currentDomain: '' }).length, 0);
  t.is('outside the domain is warned', warn({ currentDomain: 'Home' }).length, 1);
  t.is('a second spirit of the domain is warned', warn({ held: [{ typeKey: 'forest_spirit', services: 1 }] }).length, 1);
  t.is('a spent spirit is not counted', warn({ held: [{ typeKey: 'forest_spirit', services: 0 }] }).length, 0);
  t.is('no conjuring while projecting', SpiritDomains.summonWarnings({ category: 'elemental', projecting: true }).length, 1);
  t.is('an elemental has no domain to warn of', SpiritDomains.summonWarnings({ category: 'elemental', currentDomain: 'Home' }).length, 0);

  const held = [{ typeKey: 'forest_spirit', services: 2 }, { typeKey: 'hearth_spirit', services: 1 },
    { typeKey: 'mountain_spirit', services: 0 }, { typeKey: 'fire_elemental', services: 3 }];
  const keys = l => l.map(s => s.typeKey).join(',');
  t.is('moving home strands the forest spirit only', keys(SpiritDomains.stranded(held, 'Forest', 'Home')), 'forest_spirit');
  t.is('leaving every domain strands both', keys(SpiritDomains.stranded(held, 'Forest', '')), 'forest_spirit,hearth_spirit');
  t.is('no change strands nothing', SpiritDomains.stranded(held, 'Home', 'Home').length, 0);

  /* ── Sunrise and sunset (p.186) ────────────────────────────────────────────────── */
  t.ok('nature spirits vanish', SpiritDomains.vanishesAtSunrise('nature'));
  t.ok('elementals stay', !SpiritDomains.vanishesAtSunrise('elemental'));
  t.ok('insect spirits stay', !SpiritDomains.vanishesAtSunrise('insect'));

  /* ── Wiring (source checks) ────────────────────────────────────────────────────── */
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  const main = read('scripts/sr3e.js');
  const ui = read('scripts/SR3EAstralDomains.js');
  const summon = read('scripts/documents/SR3ESpiritSummoning.js');
  const models = read('scripts/data/ActorDataModels.js');
  t.is('both actor models hold the hours', models.match(/astralHours:/g)?.length, 2);
  t.is('both actor models hold the domain', models.match(/\n +domain: +new StringField/g)?.length, 2);
  t.ok('the hour buttons are registered', /astralHour: +SR3EActorSheet\._onAstralHour/.test(sheet));
  t.ok('the domain picker submits with the form', sheet.includes('name="system.domain"'));
  t.ok('the hooks are registered', main.includes('SR3EAstralDomains.register()'));
  t.ok('sunrise is a GM-only tool', /openSunrise\(\), true\)/.test(main));
  t.ok('the cancel button is permission-gated', /sr-domain-cancel-btn[\s\S]{0,200}_mine\(pl\)/.test(main));
  t.ok('cancelling writes through the GM', ui.includes("asGM('sr3e.actor.set'"));
  t.ok('the Essence Attribute is never written', !/system\.attributes\.essence/.test(ui));
  t.ok('the summon dialog shows the warnings', summon.includes('SpiritDomains.summonWarnings'));

  /* One edit on the sheet is one change: the form's save waits for the field's own (two identical domain cards, 2026-12-23). */
  const sheetSrc = readSource('scripts/sheets/SR3EActorSheet.js');
  t.ok('the field\'s save is kept', /this\._fieldSave = this\._onFieldChange\(ev\)/.test(sheetSrc));
  t.ok('the form\'s save waits for it',
    /async _processSubmitData\([^)]*\) \{\s*const saving = this\._fieldSave;\s*try \{ await saving; \}[^\n]*\n\s*return super\._processSubmitData/.test(sheetSrc));
}
