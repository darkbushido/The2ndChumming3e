/**
 * What a cyberlimb or a cybereye holds — scripts/data/cyber-capacity.mjs · TODO 276 (the cyberlimb slice).
 *
 * M&M p.36-37 (ECU), SR3 p.299 (an eye replacement holds .5 Essence of mods free), SR3 p.303 (built-in price ×4); the
 * maintainer's rulings of 2026-10-27: capacity reduced by the grade's Essence factor (to audit), synthetic +50% not on
 * built-ins, a direct neural interface's +50% stacks.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { CyberCapacity } from '../scripts/data/cyber-capacity.mjs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { readSource } from './helpers/source.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');

export const name = 'cyber-capacity';
const read = rel => readSource(rel);

const cw = (name, system = {}) => ({ type: 'cyberware', name, system: { cyberwareCategory: 'Cyberlimbs', capacity: 0, grade: 'Standard', ...system } });
const mod = (name, system = {}, extra = {}) => ({ _id: name.replace(/\W/g, ''), type: 'cyberware', name, system: { cyberwareCategory: 'Cyberlimb Mods', grade: 'Standard', ...system }, ...extra });
const graded = i => (Number(i?.system?.essenceCost) || 0) * CyberCapacity.gradeMult(i?.system?.grade);

export async function run(t) {
  /* ── Limbs (M&M p.37) ─────────────────────────────────────────────────────── */
  t.eq('obvious / synthetic arm 10 / 5, leg 20 / 10', ['Obvious Cyberarm', 'Synthetic Cyberarm', 'Obvious Cyberleg', 'Synthetic Cyberleg'].map(n => CyberCapacity.limbEcu(cw(n))), [10, 5, 20, 10]);
  t.eq('hand, forearm, foreleg, skull, torso', ['Obvious Cyber Hand', 'Synthetic Cyber Forearm', 'Obvious Cyber Foreleg', 'Obvious Cyberskull', 'Synthetic Cybertorso'].map(n => CyberCapacity.limbEcu(cw(n))), [2, 2, 8, 2, 3]);
  t.is('Kid Stealth leg 10', CyberCapacity.limbEcu(cw('Kid Stealth Leg')), 10);
  t.is('a pair is two limbs', CyberCapacity.limbEcu(cw('Pair Obvious Cyberarms')), 20);
  t.eq('a limb option is not a limb', ['Strength Enhancement [4] (Pair)', 'Quickness [2] (Pair)', 'Smartlink (Internal)', 'Fingertip Compartment'].map(n => CyberCapacity.limbEcu(cw(n))), [null, null, null, null]);
  t.is('a limb holds ECU', CyberCapacity.kind(cw('Obvious Cyberarm')), 'ecu');
  t.is('…a typed capacity wins', CyberCapacity.capacity(cw('Obvious Cyberarm', { capacity: 12 })), 12);

  /* ── Grade — M&M p.36's cut (mods ruling Q15, 2026-11-07) ─────────────────── */
  // "Reduce the number of equipment capacity units available in a limb by 10 percent for alphaware, 20 percent for betaware
  // and 25 percent for deltaware. Round fractions to the nearest .25."
  t.eq('alpha −10%, beta −20%, delta −25% of 10', ['Alpha', 'Beta', 'Delta'].map(g => CyberCapacity.capacity(cw('Obvious Cyberarm', { grade: g }))), [9, 8, 7.5]);
  t.eq('…to the nearest .25: a synthetic hand\'s 1 → 1, .75, .75', ['Alpha', 'Beta', 'Delta'].map(g => CyberCapacity.capacity(cw('Synthetic Cyber Hand', { grade: g }))), [1, 0.75, 0.75]);
  t.is('…a device keeps its own ECU whatever its grade (the book cuts only the limb)', CyberCapacity.ecuOf(mod('Smartlink (Internal)', { grade: 'Delta' })), 0.5);
  t.is('…an eye\'s .5 Essence still follows the grade\'s Essence factor', CyberCapacity.capacity({ type: 'cyberware', name: 'Cybereyes', system: { cyberwareCategory: 'Eyeware', capacity: 0.5, grade: 'Delta' } }), 0.25);

  /* ── ECU (M&M p.36) ───────────────────────────────────────────────────────── */
  t.eq('the table: smartlink .5, datajack .5, hold-out cybergun 1, heavy pistol 2.5, foot anchor 4',
    ['Smartlink (Internal)', 'Datajack', 'Hold-out Pistol', 'Heavy Pistol', 'Foot Anchor'].map(n => CyberCapacity.ecuOf(mod(n))), [0.5, 0.5, 1, 2.5, 4]);
  t.is('hydraulic jacks 4 + .5 per rating', CyberCapacity.ecuOf(mod('Hydraulic Jacks', { rating: 4 })), 6);
  t.eq('Strength Enhancement: nothing up to 3, 1 per point over', [3, 5].map(r => CyberCapacity.ecuOf(mod('Strength Enhancement', { rating: r }))), [0, 2]);
  t.is('a typed ECU wins (the GM\'s sizes, M&M p.37)', CyberCapacity.ecuOf(mod('Pocket Secretary', { ecu: 1 })), 1);
  // The compendium's own spellings read as unknown until 2026-12-24 ("CyGun Heavy(HPist)" is the table's heavy pistol).
  t.eq('the printed sizes by the compendium\'s names (M&M p.36)',
    ['CyGun Light(LPist)(CYB) (Cyberlimb)', 'Cybergun Machine Gun(MaPist)(CYB) 1 (Cyberlimb)', 'CyGun Heavy(HPist)(CYB) (Cyberlimb)', 'CyGun SMG(SMG)(CYB) (Cyberlimb)', 'CyGun Shotgun(ShtG)(CYB) (Cyberlimb)',
      'Foot, Anchor (Cyberlimb)', 'Hand, Shock (Cyberlimb)', 'Magnetic Cyberlimb (Cyberlimb)', 'Remote Control Deck (Cyberlimb)', 'Remote Control ECCM (Cyberlimb)',
      'RC Encryption Module (Cyberlimb)', 'Rigger Decryption Module (Cyberlimb)', 'Protocol Emulation Module (Cyberlimb)', 'Each Generic Port (Cyberlimb)', 'BattleTac FDDM', 'BattleTac IVIS'].map(n => CyberCapacity.ecuOf(mod(n))),
    [1.5, 2, 2.5, 3, 3.5, 4, 1, 3, 5, 0.5, 0.25, 0.25, 0.25, 0.5, 0.25, 0.5]);
  {
    // Every "(Cyberlimb)" document with no size must be one the book prints none for (the GM types it, M&M p.37).
    const dir = new URL('../packs-src/', import.meta.url), none = [];
    for (const p of readdirSync(dir).filter(x => /cyberware/.test(x))) for (const f of readdirSync(new URL(`${p}/`, dir))) {
      const d = JSON.parse(readFileSync(new URL(`${p}/${f}`, dir), 'utf8')).doc;
      if (d?.type === 'cyberware' && /\(Cyberlimb\)/.test(d.name) && CyberCapacity.ecuOf(d) === null) none.push(d.name.replace(' (Cyberlimb)', ''));
    }
    t.eq('limb mods with no printed size', none.sort(), ['Articulate Arm', 'Articulate Arm (retractable)', 'Computer w/ BattleTac Module', 'CyGun Dartgun(CYB)', 'Mount, External', 'Mount, External (retractable)',
      'Mount, Tracking', 'Mount, Tracking (retractable)', 'Optical Memory Chip', 'Personal Comm Unit', 'Pocket Secretary (Basic)', 'Signal Booster', 'Tactical Sense Program', 'Telescoping Cyberlimb']);
  }
  t.is('unknown: null', CyberCapacity.ecuOf(mod('Mystery Box')), null);
  t.ok('gear can hold a typed ECU, and its sheet shows the field once it is built into a limb (M&M p.37)',
    /class GearData[\s\S]*?ecu:\s+new NumberField\(\{ nullable: true[\s\S]*?class SkillData/.test(readSource('scripts/data/ItemDataModels.js'))
      && /CyberCapacity\.kind\(item\._sr3eHost\) === 'ecu'/.test(readSource('scripts/sheets/SR3EItemSheet.js'))
      && /case 'gear':[\s\S]{0,700}this\._capacityFields\(s\)/.test(readSource('scripts/sheets/SR3EItemSheet.js')));
  const arm = cw('Obvious Cyberarm', { installed: [mod('Smartlink (Internal)'), mod('Heavy Pistol'), mod('Mystery Box')] });
  t.eq('used: 3 ECU, the unknown named', CyberCapacity.used(arm), { used: 3, unknown: ['Mystery Box'] });

  /* ── Eyes (SR3 p.299): .5 Essence of mods free ────────────────────────────── */
  const eye = (installed, grade = 'Standard') => ({ type: 'cyberware', name: 'Eyes, Cyber Replacement', system: { cyberwareCategory: 'Eyeware', capacity: 0.5, essenceCost: 0.2, grade, installed } });
  const opt = (n, ess, grade = 'Standard') => ({ _id: n, type: 'cyberware', name: n, system: { cyberwareCategory: 'Eyeware', essenceCost: ess, grade } });
  t.is('an eye replacement holds Essence', CyberCapacity.kind(eye([])), 'essence');
  t.is('mods within .5: no Essence beyond the eye', CyberCapacity.nestedEssence(eye([opt('Low-Light', .2), opt('Thermo', .2)]), graded), 0);
  t.is('…over it: the excess', CyberCapacity.nestedEssence(eye([opt('Low-Light', .2), opt('Thermo', .2), opt('Flare', .1), opt('Mag', .2)]), graded), 0.2);
  t.is('a delta eye holds .25 — and four delta mods of .1 cost .2 Essence ×.5 each: still free', CyberCapacity.nestedEssence(eye([opt('a', .1, 'Delta'), opt('b', .1, 'Delta'), opt('c', .1, 'Delta'), opt('d', .1, 'Delta'), opt('e', .1, 'Delta')], 'Delta'), graded), 0);
  t.is('a limb\'s built-ins count in full (their own reduced Essence, M&M p.36)', CyberCapacity.nestedEssence(cw('Obvious Cyberarm', { installed: [mod('Smartlink (Internal)', { essenceCost: 0.25 })] }), graded), 0.25);

  /* ── Built-in implants reach the character ─────────────────────────────────── */
  const flat = [...CyberCapacity.flatten([{ id: 'arm', ...cw('Obvious Cyberarm', { installed: [mod('Strength Enhancement', { bonusStr: 2 })] }) }])];
  t.eq('flatten yields the limb, then its built-ins (marked)', flat.map(i => [i.name, i.builtIn === true, i.id]), [['Obvious Cyberarm', false, 'arm'], ['Strength Enhancement', true, 'arm.StrengthEnhancement']]);
  t.is('…a gear device built in is not cyberware — not yielded', [...CyberCapacity.flatten([{ id: 'a', ...cw('Obvious Cyberarm', { installed: [{ _id: 'g', type: 'gear', name: 'Pocket Secretary', system: {} }] }) }])].length, 1);

  /* ── Built-ins addressed by path (TODO 276: Stress, Concealment, VCR, healing) ─ */
  const deep = { id: 'arm', ...cw('Obvious Cyberarm', { installed: [{ ...mod('Cyber Hand'), _id: 'hand', system: { cyberwareCategory: 'Cyberlimbs', installed: [mod('Datajack', { stress: 1 })] } }] }) };
  const deepFlat = [...CyberCapacity.flatten([deep])];
  t.eq('a built-in within a built-in carries the whole path', deepFlat.map(i => i.id), ['arm', 'arm.hand', 'arm.hand.Datajack']);
  t.eq('…and names its host and the host\'s kind', [deepFlat[2].hostName, deepFlat[1].hostKind], ['Cyber Hand', 'ecu']);
  const storedArm = { ...deep, flags: { The2ndChumming3e: { stored: true } } };
  t.ok('a stored limb\'s built-ins read as stored', [...CyberCapacity.flatten([storedArm])].slice(1).every(i => i.getFlag('The2ndChumming3e', 'stored') === true));
  t.ok('…and a fitted limb\'s do not', deepFlat.slice(1).every(i => !i.getFlag('The2ndChumming3e', 'stored')));
  t.eq('fitted: a stored limb and all in it do nothing', [CyberCapacity.fitted([storedArm]).length, CyberCapacity.fitted([deep, storedArm]).length], [0, 3]);
  const where = CyberCapacity.locate([deep], 'arm.hand.Datajack');
  t.eq('locate reads the path back to the actor\'s item and the mod', [where.top.id, where.path, where.mod.name], ['arm', ['hand', 'Datajack'], 'Datajack']);
  t.eq('…a plain id or a broken path is no built-in', [CyberCapacity.locate([deep], 'arm'), CyberCapacity.locate([deep], 'arm.nope'), CyberCapacity.locate([deep], 'leg.hand')], [null, null, null]);
  const out = CyberCapacity.patched(deep, ['hand', 'Datajack'], { 'system.stress': 4 });
  t.is('patched writes the change into the nested mod', out[0].system.installed[0].system.stress, 4);
  t.ok('…keeping its other fields and leaving the limb untouched',
    out[0].system.installed[0].system.cyberwareCategory === 'Cyberlimb Mods' && deep.system.installed[0].system.installed[0].system.stress === 1);
  const skull = { id: 'skull', ...cw('Obvious Cyberskull', { installed: [mod('Vehicle Control Rig [2]')] }) };
  t.is('findVcr: a rig built into a cyberskull', CyberCapacity.findVcr([skull])?.id, 'skull.VehicleControlRig2');
  t.is('…a loose one first, as before', CyberCapacity.findVcr([{ id: 'v', ...cw('VCR [1]') }, skull])?.id, 'v');
  t.is('…none: null', CyberCapacity.findVcr([deep]), null);
  const two = [{ id: 'v1', ...cw('VCR [1]') }, { id: 'v2', ...cw('VCR [2]') }];
  t.eq('activeVcr: the slot\'s rig; an empty slot, or one naming a rig since sold, falls back to any they have; a built-in too',
    [CyberCapacity.activeVcr(two, 'v2')?.id, CyberCapacity.activeVcr(two, '')?.id, CyberCapacity.activeVcr(two, 'gone')?.id, CyberCapacity.activeVcr([skull], '')?.id, CyberCapacity.activeVcr([], '')],
    ['v2', 'v1', 'v1', 'skull.VehicleControlRig2', null]);
  t.ok('the Control Pool is figured from that same rig (SR3 p.44)', /const vcrItem\s+= CyberCapacity\.activeVcr\(this\.items, sys\.activeVCRItemId\)/.test(readSource('scripts/documents/SR3EActor.js')));
  t.is('…nor one whose skull is in Storage', CyberCapacity.findVcr([{ ...skull, flags: { The2ndChumming3e: { stored: true } } }]), null);

  /* ── Warnings ─────────────────────────────────────────────────────────────── */
  const full = cw('Obvious Cyber Hand', { installed: [mod('Foot Anchor')] });
  t.ok('over capacity warned (M&M p.37)', CyberCapacity.installWarnings(full, mod('Smartlink (Internal)'), graded).some(w => /holds 2 ECU/.test(w)));
  // M&M p.45 (TODO 374): a limb's devices need not match it; an eye's accessories do.
  t.ok('a limb mod of another grade is not warned', !CyberCapacity.installWarnings(cw('Obvious Cyberarm', { grade: 'Alpha' }), mod('Smartlink (Internal)'), graded).some(w => /same grade/.test(w)));
  const alphaEye = cw('Eyes, Cyber Replacement', { cyberwareCategory: 'Eyeware', capacity: 0.5, grade: 'Alpha' });
  t.is('…(the eye is an Essence host)', CyberCapacity.kind(alphaEye), 'essence');
  t.ok('an eye accessory of another grade is', CyberCapacity.installWarnings(alphaEye, mod('Low-light'), graded).some(w => /same grade as their device/.test(w)));
  t.ok('…"an Alpha", not "a Alpha" (seen live 2026-10-27)', CyberCapacity.installWarnings(alphaEye, mod('Low-light'), graded).some(w => /grade in an Alpha/.test(w)));
  t.ok('an unknown size warned', CyberCapacity.installWarnings(cw('Obvious Cyberarm'), mod('Mystery Box'), graded).some(w => /not known/.test(w)));
  t.eq('a fitting, matching mod: nothing', CyberCapacity.installWarnings(cw('Obvious Cyberarm'), mod('Smartlink (Internal)'), graded), []);

  /* ── Price (SR3 p.303; the rulings) ───────────────────────────────────────── */
  t.is('Man & Machine off: ×4', CyberCapacity.builtInCost(500, { mmOn: false }), 2000);
  t.is('…on: the normal price', CyberCapacity.builtInCost(500, { mmOn: true }), 500);
  t.is('a DNI\'s +50% stacks on the ×4 (the maintainer)', CyberCapacity.builtInCost(500, { mmOn: false, dni: true }), 3000);

  /* ── Wiring (source-level) ────────────────────────────────────────────────── */
  const actor = read('scripts/documents/SR3EActor.js');
  t.ok('Essence adds each host\'s built-ins through nestedEssence', /total \+= CyberCapacity\.nestedEssence\(item, graded\);/.test(actor));
  t.ok('attribute bonuses read built-ins', /for \(const item of CyberCapacity\.fitted\(this\.items \?\? \[\]\)\) \{[^\n]*\s*if \(item\.type !== 'cyberware' && item\.type !== 'bioware'\) continue;/.test(actor));
  t.ok('implant and dermal armour read built-ins', /static implantArmor\(items\) \{[\s\S]{0,120}CyberCapacity\.fitted\(items/.test(actor) && /static dermalArmorSources\(actor\)[\s\S]{0,400}CyberCapacity\.fitted\(actor\?\.items/.test(actor));
  t.ok('vision names read built-ins', /const named\s+= CyberCapacity\.fitted\(items\);/.test(read('scripts/SR3ECombatModifiers.js')));
  for (const [file, re] of [['scripts/documents/SR3EActor.js', /CyberCapacity\.activeVcr\(rigger\.items, /],
    ['scripts/documents/SR3EItem.js', /CyberCapacity\.activeVcr\(pilotActor\.items, /],
    ['scripts/sheets/SR3EVehicleSheet.js', /droneRolls \? null : CyberCapacity\.activeVcr\(driver\.items, /],
    ['scripts/SR3EVehicleChase.js', /const vcr = CyberCapacity\.activeVcr\(actor\.items, /]]) {
    t.ok(`a built-in VCR is found: ${file}`, re.test(read(file)));
  }
  t.ok('no VCR finder searches the loose items only', !['scripts/documents/SR3EActor.js', 'scripts/documents/SR3EItem.js', 'scripts/sheets/SR3EVehicleSheet.js', 'scripts/SR3EVehicleChase.js']
    .some(f => /items\.find\(i\s*=>\s*i\.type === 'cyberware' &&\s*(\/vcr|\(i\.name\.toLowerCase\(\)\.includes\('vcr'\))/.test(read(f))));
  t.ok('dermal plating built into a limb counts for healing', /for \(const i of CyberCapacity\.fitted\(actor\?\.items \?\? \[\]\)\)/.test(read('scripts/SR3EHealing.js')));
  const stress = read('scripts/SR3EStress.js');
  t.ok('Stress lists built-ins, not stored ones', /implants\(actor\) \{\s*return \[\.\.\.CyberCapacity\.flatten\(actor\?\.items \?\? \[\]\)\]\.filter[\s\S]{0,140}'stored'\)\)/.test(stress));
  t.ok('…and writes a built-in\'s Stress into its limb', /where\.top\.update\(\{ 'system\.installed': CyberCapacity\.patched\(where\.top, where\.path, \{ 'system\.stress': after \}\) \}\)/.test(stress));
  t.ok('…the slots skip an eye\'s options (the eye entry carries their excess)', /!\(i\.builtIn && i\.hostKind === 'essence'\)/.test(stress) && /CyberCapacity\.nestedEssence\(i, graded\)/.test(stress));
  t.ok('install warns about capacity and grade', /CyberCapacity\.installWarnings\(host, source\.toObject\(\), graded\)/.test(read('scripts/SR3EItemMods.js')));

  /* ── The character's Essence (SR3EActor.installedEssenceCost) ──────────────── */
  const armWith = cw('Obvious Cyberarm', { essenceCost: 1, installed: [mod('Smartlink (Internal)', { essenceCost: 0.25 })] });
  const eyes = { type: 'cyberware', name: 'Eyes, Cyber Replacement', system: { cyberwareCategory: 'Eyeware', capacity: 0.5, essenceCost: 0.2, grade: 'Standard',
    installed: [{ _id: 'll', type: 'cyberware', name: 'Low-Light', system: { essenceCost: 0.2 } }, { _id: 'th', type: 'cyberware', name: 'Thermo', system: { essenceCost: 0.2 } }] } };
  t.is('arm 1 + its smartlink .25 = 1.25', SR3EActor.installedEssenceCost([armWith]), 1.25);
  t.is('…and that is what taking on the whole arm costs', SR3EActor.installEssenceCharge(armWith), 1.25);
  {
    // A new implant dropped straight into a limb or an eye: found live 2026-12-24, nothing was ever recorded as lost.
    const opt = mod('Eyes, Low-Light', { essenceCost: 0.2 }), eye = n => cw('Eyes, Cyber Replacement', { essenceCost: 0.2, cyberwareCategory: 'Eyeware', capacity: 0.5, installed: Array(n).fill(opt) });
    t.eq('into the eyes: two options free, the third costs .1, the fourth .2 (SR3 p.299)', [0, 1, 2, 3].map(n => CyberCapacity.installCharge(eye(n), opt, graded)), [0, 0, 0.1, 0.2]);
    t.is('into an arm: its own .25 (M&M p.36)', CyberCapacity.installCharge(cw('Obvious Cyberarm', { essenceCost: 1 }), mod('Smartlink (Internal)', { essenceCost: 0.25 }), graded), 0.25);
    const inst = readSource('scripts/SR3EItemMods.js'), hooks = readSource('scripts/sr3e.js');
    t.ok('the installer sends the charge, unless the implant was on this body already', /const charge = host\.type === 'cyberware' && !fromBody \? CyberCapacity\.installCharge\(host, data, graded\) : 0;/.test(inst) && /sr3eEssenceCharge: \{ cost: charge/.test(inst));
    t.ok('…and the GM records it', /if \(options\?\.sr3eEssenceCharge\) _ratchetEssenceOnInstall\(item, options\.sr3eEssenceCharge\)/.test(hooks));
  }
  t.is('eyes .2 with .4 of mods inside the free .5: .2', SR3EActor.installedEssenceCost([eyes]), 0.2);
  t.is('the same mods LOOSE (as before): .2 + .2 + .2', SR3EActor.installedEssenceCost([{ ...eyes, system: { ...eyes.system, installed: [] } },
    { type: 'cyberware', name: 'Low-Light', system: { essenceCost: 0.2 } }, { type: 'cyberware', name: 'Thermo', system: { essenceCost: 0.2 } }]), 0.6);
  t.eq('implant armour from a limb\'s built-in plating counts', SR3EActor.implantArmor([{ id: 'a', ...cw('Obvious Cyberarm', { installed: [mod('Armor: Ballistic', { bonusBallistic: 2 })] }) }]).ballistic, 2);

  /* ── M&M p.39's prices (mods ruling Q16, 2026-11-07 — read from the page) ─── */
  const pack = rel => JSON.parse(read(`packs-src/${rel}`)).doc.system;
  t.eq('Cyberskates 1,000¥, retractable 2,500¥', [pack('sr3e-mm-cyberware/cyberskates-cyberlimb.sr3e-cyberware-0741.json').cost,
    pack('sr3e-mm-cyberware/cyberskates-retractable-cyberlimb.sr3e-cyberware-0742.json').cost], [1000, 2500]);
  const dni = pack('sr3e-sr3-cyberware/direct-neural-interface-cyberlimb.sr3e-cyberware-0743.json');
  t.eq('Direct Neural Interface 4,500¥, .1 Essence', [dni.cost, dni.essenceCost], [4500, 0.1]);
  t.is('….25 ECU', CyberCapacity.ecuOf(mod('Direct Neural Interface (Cyberlimb)')), 0.25);
  t.is('DNI adaptation: ×150% of the device', CyberCapacity.builtInCost(1000, { mmOn: true, dni: true }), 1500);

  /* ── The actor sheet's row: how full a limb is (TODO 256) ─────────────────── */
  const g0 = () => 0;
  const hand = cw('Cyber Hand', { installed: [mod('Smartlink (Internal)', { ecu: 0.5 })] });
  const f1 = CyberCapacity.fill(hand, g0);
  t.ok('a cyber hand with a .5 ECU smartlink: 0.5 / 2 ECU, not over', f1 && f1.used === 0.5 && f1.cap === 2 && !f1.over && f1.text === '0.5 / 2 ECU');
  const over = CyberCapacity.fill(cw('Cyber Hand', { installed: [mod('Foot Anchor', { ecu: 4 })] }), g0);
  t.ok('a Foot Anchor (4 ECU) in a 2 ECU hand reads over — a warning, nothing refused', over?.over && over?.used === 4);
  t.is('a plain implant holds nothing', CyberCapacity.fill({ type: 'cyberware', name: 'Datajack', system: { cyberwareCategory: 'Headware' } }, g0), null);
  t.ok('an eye shows its free Essence', CyberCapacity.fill(eyes, () => 0.2)?.unit === 'Essence free');
  t.ok('the actor sheet row shows the fill', /CyberCapacity\.fill\(/.test(read('scripts/sheets/SR3EActorSheet.js')));
}
