/**
 * The neurological tag on implants · TODO 430's follow-up — Matrix p.107 (cerebropathic IC), M&M p.8, p.38, p.71.
 *
 * ⚠ Fixtures are chosen so the wrong readings differ: a Datajack and a Smartlink are wired but Dermal Plating and Bone Lacing are not;
 * a cyberlimb MOD is not wired but a cyberlimb is; a cultured bioware is neural but a standard one (Muscle Toner) is not; the pool is the
 * ticked implants alone and falls back to every implant only when none is ticked; the migration only sets, never clears.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSource } from './helpers/source.mjs';
import { NeuroImplants } from '../scripts/data/neuro-implants.mjs';

export const name = 'neuro-implants';
const here = path.dirname(fileURLToPath(import.meta.url));
const cy = (n, cat, extra = {}) => ({ type: 'cyberware', name: n, system: { cyberwareCategory: cat, ...extra } });
const bio = (n, cat, extra = {}) => ({ type: 'bioware', name: n, system: { biowareCategory: cat, ...extra } });

export async function run(t) {
  /* ── classify: what the book wires ─────────────────────────────────────────────────────── */
  t.eq('headware, eyes, ears, senses, Matrix and rigger ware are wired', [
    cy('Datajack', 'Headware'), cy('Eyes, Low-Light', 'Eyeware'), cy('Ear Recorder', 'Earware'), cy('Olfactory Boost', 'Senseware'),
    cy('ASIST (Datajack Modification)', 'Matrixware'), cy('Vehicle Control Rig', 'Rigger'),
  ].map(i => NeuroImplants.classify(i)), [true, true, true, true, true, true]);
  t.eq('communications implants and cyberweapons are wired too (maintainer, 2026-12-20), but the same thing built into a cyberlimb is not (M&M p.38)', [
    cy('Commlink [3](Radio/Phone)', 'Communications'), cy('Radio', 'Communications'), cy('Voice Modulator, Tonal Shift', 'Communications'),
    cy('Hand Blade,(CYB)', 'Cyberweapons'), cy('Spur(CYB)', 'Cyberweapons'), cy('Hand Razors(CYB)', 'Cyberweapons'),
    cy('Personal Comm Unit (Cyberlimb)', 'Cyberlimb Mods'), cy('CyGun Light(LPist)(CYB) (Cyberlimb)', 'Cyberlimb Mods'),
  ].map(i => NeuroImplants.classify(i)), [true, true, true, true, true, true, false, false]);
  t.eq('the migration ticks an owned commlink and hand blade', [NeuroImplants.fixItem(cy('Commlink', 'Communications')), NeuroImplants.fixItem(cy('Hand Blade,(CYB)', 'Cyberweapons'))],
    [{ 'system.neurological': true }, { 'system.neurological': true }]);
  t.eq('wired and boosted reflexes, move-by-wire, skillwires and smartlinks are wired bodyware', [
    cy('Wired Reflexes [2](step)', 'Bodyware'), cy('Boosted Reflexes', 'Bodyware'), cy('Move-by-Wire', 'Bodyware'),
    cy('Skillwires [3] MP 27', 'Bodyware'), cy('Smartlink', 'Bodyware'),
  ].map(i => NeuroImplants.classify(i)), [true, true, true, true, true]);
  t.eq('armour, lacing, filters, compartments, injectors are NOT wired', [
    cy('Dermal Plating', 'Bodyware'), cy('Bone Lace, Titanium', 'Bodyware'), cy('Filter: Air', 'Bodyware'),
    cy('Autoinjector', 'Bodyware'), cy('Internal Air Tank', 'Bodyware'), cy('Fingertip Compartment', 'Hands'),
  ].map(i => NeuroImplants.classify(i)), [false, false, false, false, false, false]);
  t.eq('in headware and eyes, the bomb, the tooth, the cosmetic eye and the covers are not wired', [
    cy('Cranial Bomb Microbomb', 'Headware'), cy('Tooth Compartment (storage)', 'Headware'), cy('Eyes, Cosmetic', 'Eyeware'),
    cy('Eyes, Protective Covers', 'Eyeware'), cy('Cosmetic Modification', 'Earware'),
  ].map(i => NeuroImplants.classify(i)), [false, false, false, false, false]);
  t.eq('a cyberlimb is nerve-controlled; its mods are not, but the direct neural interface is (M&M p.38)', [
    cy('Obvious Cyberarm', 'Cyberlimbs'), cy('Strength Enhancement [3] (Pair)', 'Cyberlimbs'), cy('Peg Leg (knee)', 'Cyberlimbs'),
    cy('Armor: Ballistic (Cyberlimb)', 'Cyberlimb Mods'), cy('Tactical Computer (Cyberlimb)', 'Cyberlimb Mods'), cy('Direct Neural Interface (Cyberlimb)', 'Cyberlimb Mods'),
  ].map(i => NeuroImplants.classify(i)), [true, true, false, false, false, true]);
  t.eq('cultured bioware is neural bioware (M&M p.71); standard bioware and genetech are not', [
    bio('Cerebral Booster', 'Cultured'), bio('Synaptic Accelerator', 'Cultured'), bio('Muscle Toner', 'Standard'), bio('Angiotensin', 'Genetech'),
  ].map(i => NeuroImplants.classify(i)), [true, true, false, false]);
  t.is('anything that is not an implant is never wired', NeuroImplants.classify({ type: 'weapon', name: 'Datajack', system: {} }), false);

  /* ── the pool cerebropathic IC draws from ───────────────────────────────────────────────── */
  const jack = { id: 'a', type: 'cyberware', name: 'Datajack', system: { neurological: true } };
  const plate = { id: 'b', type: 'cyberware', name: 'Dermal Plating', system: { neurological: false } };
  const old = { id: 'c', type: 'bioware', name: 'Muscle Toner', system: {} };   // made before the field existed
  const gun = { id: 'd', type: 'weapon', name: 'Predator', system: {} };
  const mixed = NeuroImplants.pool([jack, plate, old, gun]);
  t.eq('the pool is the ticked implants only', mixed.items.map(i => i.id), ['a']);
  t.is('…and says it did not fall back', mixed.fellBack, false);
  const none = NeuroImplants.pool([plate, old, gun]);
  t.eq('with none ticked the pool is every implant (never a weapon)', none.items.map(i => i.id), ['b', 'c']);
  t.is('…and says it fell back, for the warning', none.fellBack, true);
  t.eq('a character with no implants has an empty pool and no warning', [NeuroImplants.pool([gun]).items.length, NeuroImplants.pool([gun]).fellBack, NeuroImplants.pool(undefined).fellBack], [0, false, false]);
  t.is('a missing field reads as false', NeuroImplants.isNeurological(old), false);

  /* ── the migration: sets, never clears, idempotent ──────────────────────────────────────── */
  t.eq('an owned Datajack with the box clear is ticked', NeuroImplants.fixItem({ type: 'cyberware', name: 'Datajack', system: { cyberwareCategory: 'Headware', neurological: false } }), { 'system.neurological': true });
  t.is('one already ticked is left alone (so a second run changes nothing)', NeuroImplants.fixItem({ type: 'cyberware', name: 'Datajack', system: { cyberwareCategory: 'Headware', neurological: true } }), null);
  t.is('Dermal Plating is not ticked', NeuroImplants.fixItem({ type: 'cyberware', name: 'Dermal Plating', system: { cyberwareCategory: 'Bodyware' } }), null);
  t.is('a GM\'s own ticked plating is never cleared', NeuroImplants.fixItem({ type: 'cyberware', name: 'Dermal Plating', system: { cyberwareCategory: 'Bodyware', neurological: true } }), null);
  t.is('a weapon is never touched', NeuroImplants.fixItem({ type: 'weapon', name: 'Datajack', system: {} }), null);

  /* ── the packs ship the flag, and it is the module's verdict ────────────────────────────── */
  const root = path.join(here, '..', 'packs-src');
  let implants = 0, wrong = [], tagged = 0;
  for (const dir of fs.readdirSync(root)) for (const f of fs.readdirSync(path.join(root, dir)).filter(x => x.endsWith('.json'))) {
    const doc = JSON.parse(fs.readFileSync(path.join(root, dir, f), 'utf8')).doc;
    if (!['cyberware', 'bioware'].includes(doc?.type)) continue;
    implants++;
    if (doc.system.neurological !== NeuroImplants.classify(doc)) wrong.push(`${dir}/${doc.name}`);
    if (doc.system.neurological) tagged++;
  }
  t.ok('there are implants in the packs, and some are tagged and some are not', implants > 400 && tagged > 100 && tagged < implants);
  t.eq('every implant in packs-src carries the flag the module gives it', wrong, []);

  /* ── wiring ─────────────────────────────────────────────────────────────────────────────── */
  const ic = readSource('scripts/SR3EOrthoIC.js'), mig = readSource('scripts/SR3EMigrations.js'), sheet = readSource('scripts/sheets/SR3EItemSheet.js'), models = readSource('scripts/data/ItemDataModels.js');
  t.ok('with no implant to take a point the card says so, instead of "picked among the 0 … at random"', /where\.implant \? \(!pool\.length\s+\? `⚠ [^`]*has no cyberware or bioware/.test(ic));
  t.ok('the MPCP card reads as a sentence (it said "restore itXX raised the TN")', /restore it\.\$\{ctx\.hardening \? ' Hardening raised the TN;' : ''\} Armor has no effect/.test(ic) && !/XX/.test(ic));
  t.ok('cerebropathic IC picks from the neurological pool and warns on the fall-back', /NeuroImplants\.pool\(decker\?\.items\)/.test(ic) && /fellBack/.test(ic));
  t.ok('the 0.10.0 migration runs NeuroImplants.fixItem', /fixItem: item => NeuroImplants\.fixItem\(item\)/.test(mig));
  t.ok('the item sheet shows the checkbox on cyberware and bioware', /'neurological', s\.neurological/.test(sheet));
  t.is('the field is declared on both models', (models.match(/neurological:\s+new BooleanField/g) ?? []).length, 2);
}
