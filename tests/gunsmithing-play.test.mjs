/**
 * Gunsmithing in play — the designer's "design from a frame", the gun's FCU, the unlisted-mod price and install test,
 * the gas vent's figures from the table · TODO 360 (the remainder of 279). Rules: tests/gunsmithing.test.mjs.
 */
import { readSource } from './helpers/source.mjs';
import { GearDesign } from '../scripts/data/gear-design.mjs';
import { WeaponDesignerView } from '../scripts/data/weapon-designer-view.mjs';
import { Gunsmithing, MODIFICATIONS } from '../scripts/data/gunsmithing.mjs';
import { ModRemoval } from '../scripts/data/mod-removal.mjs';
import { WeaponAccessories } from '../scripts/data/weapon-accessories.mjs';

export const name = 'gunsmithing-play';

export async function run(t) {
  // (1) The designer: a frame design is choices only
  const raw = { format: 'sr3e-design', schema: 1, kind: 'weapon', name: 'Thunderer',
    frame: { frame: 'shotgun', options: [{ key: 'heavyBarrel' }, { key: 'nope' }, { key: 'increasedPower', level: 2, dp: 1 }, { key: 'firingMode', choice: 'sa/bf' }],
      mods: [{ key: 'foregrip' }, { key: 'imagingSystems', choice: 'bogus' }, { key: 'fake' }] } };
  const { design, warnings } = GearDesign.normalise(raw);
  t.eq('a frame design keeps its known options and mods', [design.frame.frame, design.frame.options.map(o => o.key), design.frame.mods.map(m => m.key)],
    ['shotgun', ['heavyBarrel', 'increasedPower', 'firingMode'], ['foregrip', 'imagingSystems']]);
  t.ok('…unknown ones are warned about, not silently kept', warnings.some(w => /design option "nope"/.test(w)) && warnings.some(w => /modification "fake"/.test(w)));
  t.is('…a choice outside the table falls back to the first', design.frame.mods[1].choice, 'flashlight');
  t.is('…a typed figure is never read', JSON.stringify(design.frame.options[1]), '{"key":"increasedPower","level":2}');
  t.is('…a bad mode falls back to the frame\'s own', design.frame.options[2].choice, 'SA');
  t.is('an unknown frame is dropped with a warning', GearDesign.normalise({ kind: 'weapon', frame: { frame: 'laser' } }).design.frame, undefined);
  t.is('a frame design has no book base', design.base, '');

  const r = await GearDesign.assemble(design, () => null);
  const direct = Gunsmithing.designCost(design.frame);
  t.eq('assemble prices it at DPV x 5 through the same module', [r.totals.cost, r.totals.dp, r.weapon.system.cost], [direct.dpv * 5, direct.dpv, direct.dpv * 5]);
  t.ok('…the item is a firearm named by the design', r.weapon.type === 'firearm' && r.weapon.name === 'Thunderer');
  const claimed = GearDesign.normalise({ ...raw, claimed: { cost: 1, dp: 1 } }).design;
  t.ok('a design that claims a cheaper gun is told so, and imported at the recomputed price', GearDesign.mismatches(claimed, r.totals).some(m => /recomputed/.test(m)));

  // The wizard offers it, and renders it
  const view = { design: { ...GearDesign.blank('x'), frame: design.frame }, ui: {}, step: 1, items: {}, r, img: () => '', finish: () => '' };
  const html = WeaponDesignerView.html(view);
  t.ok('the frame page shows the price in DPV x 5 and the FCU left', /DPV × 5/.test(html) && /FCU left/.test(html));
  t.ok('…its options and modifications are there to tick', /data-wf-opt="heavyBarrel"/.test(html) && /data-wf-mod="foregrip"/.test(html));
  t.ok('…the book-gun step 1 has the "Design from a frame" chip', /data-wframe-start/.test(WeaponDesignerView.stepGun({ ...view, design: GearDesign.blank('x') })));

  // (2) The FCU on the gun's sheet and the warning per install (source-level: sheets need Foundry)
  const sheet = readSource('scripts/sheets/SR3EItemSheet.js');
  t.ok('the item sheet shows the FCU line for a firearm', /item\.type === 'firearm' \? this\._gunFcu\(item\)/.test(sheet));
  t.ok('…and a Base FCU field', /'Base FCU', 'fcu'/.test(sheet));
  t.ok('the actor sheet chip carries it', /Gunsmithing\.gunFcu\(item\.toObject/.test(readSource('scripts/sheets/SR3EActorSheet.js')));
  t.ok('the firearm data model has a nullable fcu', /fcu:\s+new NumberField\(\{ nullable: true, initial: null/.test(readSource('scripts/data/ItemDataModels.js')));

  // (3) Install: warnings, the DP x 8 price, the test
  const glue = readSource('scripts/SR3EItemMods.js');
  t.ok('install warns about FCU and the frame', /Gunsmithing\.installWarnings\(host\.toObject\(\), source\.toObject\(\)\)/.test(glue));
  t.ok('an unlisted mod is priced DP x 8 — never over an internal smartgun priced from the gun (mods ruling Q10)', /smartCost === null \? Gunsmithing\.unlistedPrice\(/.test(glue));
  t.ok('…and the install test is offered, not forced', /if \(unlisted\) SR3EItemMods\.offerInstallTest\(host, data\)/.test(glue));
  t.ok('the follow-up is registered', /modInstall:\s+\['SR3EItemMods', 'installRolled'\]/.test(readSource('scripts/documents/SR3EActor.js')));
  t.ok('two skills mean two tests (the second rolls from the first\'s follow-up)', /step < ctx\.skills\.length/.test(glue));

  // (4) The gas vent's removal figures are the table's
  t.eq('ModRemoval.PERMANENT gas vent = MODIFICATIONS.gasVent (TN, hours)', [ModRemoval.PERMANENT['weapon|Gas Vent'].tn, ModRemoval.PERMANENT['weapon|Gas Vent'].baseHours], [MODIFICATIONS.gasVent.tn, MODIFICATIONS.gasVent.baseHours]);
  t.ok('…read from it, not copied', /tn: MODIFICATIONS\.gasVent\.tn, baseHours: MODIFICATIONS\.gasVent\.baseHours/.test(readSource('scripts/data/mod-removal.mjs')));

  // (5) The internal smartgun: a stock gun's own price (SR3 p.281, ruled Q10) vs CC's DPV figure
  const smg = { name: 'HK MP-5', system: { category: 'SMG', cost: 1200 } };
  t.is('a smartgun put into a stock gun costs the gun\'s price (SR3 p.281 — it "doubles" the cost)', WeaponAccessories.internalSmartgunCost(smg, { name: 'Smartgun (Internal)' }), 1200);
  t.is('…a smartlink-2, 150%', WeaponAccessories.internalSmartgunCost(smg, { name: 'Smartlink level II (Internal)' }), 1800);
  t.is('…CC\'s DP figure (frame DPV 100 x 8 = 800¥) is the DESIGN price: used in a design and for a stock gun only when no gun price rules', Gunsmithing.customPrice('smartgunInternal', 'standard', { frame: 'smg' }), 800);
  t.is('…designed in from a frame, it is the frame\'s DPV x 5', Gunsmithing.buildItem({ frame: 'smg', mods: [{ key: 'smartgunInternal' }] }).dpv, 200);
}
