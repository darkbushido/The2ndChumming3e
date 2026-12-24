/**
 * Conjuring extras · SR3 pp.166-167, 184-188, MitS p.169 (TODO 369, part 3). Rules are pure; the services window, the
 * Aid Sorcery / Aid Study prompts and the sustained-spell record are checked at source level.
 */
import { readFileSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';

const { SR3EConjuring } = await import('../scripts/SR3EConjuring.js');
const { Conjuring: C } = await import('../scripts/data/conjuring-extras.mjs');

export const name = 'conjuring-extras';

export async function run(t) {
  /* ── Elements and what they aid (p.187) ────────────────────────────────────── */
  t.is('elementOf reads the element from the type key', C.elementOf('fire_elemental') + C.elementOf('earth_elemental') + C.elementOf('hearth_spirit'), 'fireearth');
  t.is('fire aids Combat, air Detection, water Illusion, earth Manipulation', ['fire', 'air', 'water', 'earth'].map(C.aidCategory).join(), 'Combat,Detection,Illusion,Manipulation');
  t.ok('nothing aids Health', !['fire', 'air', 'water', 'earth'].some(e => C.aids(e, 'Health')));
  t.ok('earth aids the Manipulation subtypes', C.aids('earth', 'Telekinetic') && C.aids('earth', 'Transformation') && !C.aids('fire', 'Telekinetic'));
  t.ok('fire aids Combat only', C.aids('fire', 'Combat') && !C.aids('fire', 'Detection'));

  /* ── Aid Sorcery: a die costs a point of Force (p.187) ─────────────────────── */
  t.is('asking for 4 dice of Force 6 leaves 2', JSON.stringify(C.aidSpend(6, 4)), JSON.stringify({ dice: 4, left: 2, vanished: false }));
  t.is('it cannot give more than its Force', C.aidSpend(3, 9).dice, 3);
  t.ok('at Force 0 it vanishes', C.aidSpend(3, 3).vanished);
  t.is('the Force spent stays spent: 4 less 3 is 1 for the next service', C.forceNow(4, 3), 1);
  t.is('…never below 0', C.forceNow(4, 9), 0);
  t.is('…and an untouched one is whole', C.forceNow(4), 4);

  /* ── Aid Study (p.187) ─────────────────────────────────────────────────────── */
  t.is('its Force in dice', C.aidStudyDice(5), 5);
  t.ok('one spirit, one time, per spell', !C.aidStudyAllowed(['a'], 'a') && C.aidStudyAllowed(['a'], 'b') && C.aidStudyAllowed(undefined, 'a'));

  /* ── Sustaining (p.187) ────────────────────────────────────────────────────── */
  t.is('a Combat Turn per point of Force', C.sustainTurns(6), 6);
  t.is('bound: Force days', C.boundDays(6), 6);
  t.is('each day or part of one costs a permanent point of Force', C.boundForceAfter(6, 2) + '/' + C.boundForceAfter(6, 0.5) + '/' + C.boundForceAfter(2, 9), '4/5/0');

  /* ── Binding, radius, idle time (pp.186-187) ───────────────────────────────── */
  t.is('a mage binds Charisma elementals', C.bindLimit(5), 5);
  t.ok('at the limit another is over', C.overBound(5, 5) && !C.overBound(4, 5));
  t.is('the radius is (Willpower + Charisma + Magic) × 10 m', C.radius(4, 5, 6), 150);
  t.is('a service is used up every full 24 hours', C.idleServices(23) + '/' + C.idleServices(24) + '/' + C.idleServices(49), '0/1/2');
  t.is('the summoning takes Force hours', C.summonHours(6), 6);

  /* ── Materials, library, circle, lodge (pp.166-167, 305; MitS p.169) ───────── */
  t.is('elemental materials: Force × 1,000¥, Force/24 hrs, used up', JSON.stringify(C.materials(4)), JSON.stringify({ nuyen: 4000, avail: '4/24 hrs', usedUp: true }));
  t.is('ally and watcher materials are Force/36 hrs', C.materials(4, 'ally').avail, '4/36 hrs');
  t.is('a Sorcery 6 library costs 36,000¥', C.libraryCost(6), 36000);
  t.is('upgrading rating 3 to 5 costs 16,000¥', C.libraryUpgrade(3, 5), 16000);
  t.is('renting a library is rating × 100¥ an hour', C.libraryRent(10), 1000);
  t.is('a rating 4 circle: 4 hours, 4 m, 16¥', JSON.stringify(C.circle(4)), JSON.stringify({ hours: 4, diameter: 4, nuyen: 16 }));
  t.is('a permanent circle: rating days, rating² × 100¥', C.circle(4, true).hours + '/' + C.circle(4, true).nuyen, '96/1600');
  t.is('a lodge is 500¥ a Force; Force 4 to 6 is 1,000¥ and two days', JSON.stringify(C.lodge(6, 4)), JSON.stringify({ nuyen: 1000, days: 2 }));

  /* ── What an elemental summoning needs (p.186) ─────────────────────────────── */
  const sheet = [{ name: 'Hermetic Library (Conjuring)', rating: 6 }, { name: 'Hermetic Circle (Fire)', rating: 6 }];
  t.ok('a library and the right circle, rated to the Force, are enough', C.preparation(sheet, 'fire', 6).ok);
  t.ok('a circle for another element is named', C.preparation(sheet, 'water', 6).warn.some(w => /not for water/.test(w)));
  t.ok('a library below the Force is named', C.preparation(sheet, 'fire', 7).warn.some(w => /library of rating 7; the sheet has 6/.test(w)));
  t.ok('a Sorcery library is not a Conjuring library', !C.preparation([{ name: 'Hermetic Library (Sorcery)', rating: 9 }, sheet[1]], 'fire', 6).ok);
  t.ok('nothing on the sheet says so', C.preparation([], 'fire', 3).warn.length === 2);
  t.is('materials and hours ride with it', C.preparation(sheet, 'fire', 6).materials.nuyen + '/' + C.preparation(sheet, 'fire', 6).hours, '6000/6');
  t.is('bound spirits are counted, a finished one is not', C.boundCount([{ elemental: true, services: 2 }, { elemental: true, services: 0 }, { elemental: false, services: 3 }, { elemental: true, services: 0, remote: true }]), 2);

  /* ── The wiring, at source level ───────────────────────────────────────────── */
  const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
  const ui = read('../scripts/SR3EConjuring.js');
  const item = readSource('scripts/documents/SR3EItem.js');
  const summon = read('../scripts/documents/SR3ESpiritSummoning.js');
  const models = read('../scripts/data/ActorDataModels.js');
  const sheet_ = read('../scripts/sheets/SR3EActorSheet.js');
  const learn = read('../scripts/SR3ESpellLearning.js');
  t.ok('the cast card names the foci and the elemental that added dice', /helped {7}= \[\.\.\.focusRoll\.parts, \.\.\.aidRoll\.parts\]/.test(item) && item.includes("helped.length ? ` + ${helped.join(', ')}`"));
  t.ok('the Sorcery cast offers an elemental’s Aid Sorcery dice', /SR3EConjuring\.promptAid\(actor/.test(item));
  t.ok('the summon dialog states the preparation', /Conjuring\.preparation/.test(summon));
  t.ok('a sustained spell records the spirit that holds it (a model drops undeclared keys)', /spiritHeld:/.test(models));
  t.ok('learning takes Aid Study dice', /sp-aid/.test(learn) && /ctx\.aid/.test(learn));
  t.ok('the sheet lists the summoned spirits', /SR3EConjuring\.spiritsHtml/.test(sheet_));
  t.ok('a service does not delete the spirit it is performed by', !/dismissSpirit/.test(ui.slice(ui.indexOf('async useService'), ui.indexOf('async useService') + 3000)));

  /* ── The open sheet follows the spirit's own flags (found in simulated play, 2026-12-23) ─────────────────── */
  {
    const prev = globalThis.game;
    globalThis.game = { sr3e: { SR3ESpiritSummoning: { _spiritFlag: (a, k) => a?.f?.[k] } } };
    const mage = { id: 'mage' }, of = who => ({ id: 'sp', f: { isSpirit: true, conjurerRef: who, conjurerId: who } });
    t.ok('a change to their own spirit redraws the conjurer\'s sheet', SR3EConjuring.redraws(mage, of('mage')));
    t.ok('somebody else\'s spirit does not', !SR3EConjuring.redraws(mage, of('other')));
    t.ok('nor does an ordinary actor', !SR3EConjuring.redraws(mage, { id: 'x', f: {} }));
    t.ok('a spirit handed over leaves the old master\'s sheet', SR3EConjuring.redraws(mage, of('other'), ['sp']));
    globalThis.game = prev;
    const sheet = readSource('scripts/sheets/SR3EActorSheet.js');
    t.ok('the sheet listens for spirits made, changed and removed', /\['createActor', 'updateActor', 'deleteActor'\]\.map\(hook => \[hook, Hooks\.on\(hook, redraw\)\]\)/.test(sheet));
    t.ok('…and stops listening when it closes', /_onClose\(options\) \{\s*super\._onClose\?\.\(options\);\s*this\._dropSpiritHooks\(\)/.test(sheet));
  }
  t.ok('the dialog is wired through wait()’s render option, not a hook', !/Hooks\.on\('renderDialogV2'/.test(ui));
}
