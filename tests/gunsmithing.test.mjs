/**
 * Firearm design and customisation — Cannon Companion pp.72-84 · TODO 279.
 *
 * Design cost is total DPV x 5 (CC p.78); customising an existing gun is DP x 8 with no Street Index (CC p.80). Rules the
 * book sets are warned about, never refused: FCU used must stay below the base FCU (CC p.80), one item per mount, option lists.
 */
import { Gunsmithing, FRAMES, MODIFICATIONS, DESIGN_OPTIONS, OPTIONS_BY_FRAME, DESIGN_MARKUP, CUSTOM_MARKUP } from '../scripts/data/gunsmithing.mjs';

export const name = 'gunsmithing';

export async function run(t) {
  t.is('the design markup is 5 (CC p.78)', DESIGN_MARKUP, 5);
  t.is('the customisation markup is 8 (CC p.80)', CUSTOM_MARKUP, 8);

  // Every frame: power / damage / modes / conceal / weight / ammo / load / mounts / FCU / DPV (CC p.75)
  const rows = [
    ['holdOut', 4, 'L', 'SS', 8, 0.5, 4, 'c', '', 1, 25],
    ['lightPistol', 6, 'L', 'SA', 6, 1.25, 12, 'c', 'Barrel,Top', 1.5, 90],
    ['machinePistol', 6, 'L', 'SA/BF', 6, 3.5, 30, 'c', 'Barrel,Top', 1, 180],
    ['heavyPistol', 9, 'M', 'SA', 5, 2.75, 10, 'c', 'Barrel,Top', 2, 120],
    ['smg', 6, 'M', 'SA/BF', 4, 4, 20, 'c', 'Barrel,Top,Under', 1.5, 100],
    ['shotgun', 8, 'S', 'SA', 3, 4.5, 5, 'm', 'Barrel,Top,Under', 2.5, 130],
    ['taser', 10, 'S', 'SA', 5, 2.5, 3, 'm', 'Top', 1, 200],
    ['sportRifle', 7, 'S', 'SA', 2, 4.5, 5, 'm', 'Barrel,Top,Under', 2.5, 125],
    ['assaultRifle', 8, 'M', 'SA/BF/FA', 3, 6, 30, 'c', 'Barrel,Top,Under', 3, 225],
    ['sniperRifle', 14, 'S', 'SA', null, 6, 6, 'm', 'Barrel,Top,Under', 2.5, 800],
    ['lmg', 7, 'S', 'BF/FA', null, 12, 40, 'c', 'Barrel,Top,Under', 4, 425],
    ['mmg', 9, 'S', 'FA', null, 15, 30, 'c', 'Barrel,Top,Under', 4, 700],
    ['hmg', 10, 'S', 'FA', null, 18, 30, 'c', 'Barrel,Top,Under', 4, 1000],
    ['assaultCannon', 18, 'D', 'SS', null, 22, 20, 'c', 'Barrel,Top,Under', 4, 1400],
  ];
  t.is('fourteen frames', Object.keys(FRAMES).length, 14);
  for (const [k, power, dmg, modes, conceal, weight, ammo, load, mounts, fcu, dpv] of rows) {
    const f = Gunsmithing.frame(k);
    t.eq(`frame ${k}`, [f.power, f.damage, f.modes.join('/'), f.conceal, f.weight, f.ammo, f.load, f.mounts.join(','), f.fcu, f.dpv],
      [power, dmg, modes, conceal, weight, ammo, load, mounts, fcu, dpv]);
  }
  t.is('an unknown frame is null', Gunsmithing.frame('nope'), null);

  // The worked total (CC p.78: nuyen = DPV x 5). Built to total 585 DPV.
  const worked = Gunsmithing.designCost({
    frame: 'smg',
    options: [{ key: 'increasedPower', level: 1 }, { key: 'recoilCompensation', level: 1 }],
    mods: [{ key: 'laserSight', choice: 'high' }, { key: 'rangeFinder' }, { key: 'personalizedGrip' }],
  });
  t.is('SMG + power + RC + laser + range finder + grip = 585 DPV', worked.dpv, 585);
  t.is('585 DPV costs 2925¥ (x5)', worked.nuyen, 2925);
  t.eq('…no warnings, FCU 1.25 of 1.5 used', [worked.warnings, worked.fcu], [[], { base: 1.5, used: 1.25, left: 0.25 }]);
  t.is('…power 7', worked.power, 7);
  t.is('a bare frame is its DPV x 5', Gunsmithing.designCost({ frame: 'lightPistol' }).nuyen, 450);

  // FCU: all of it may be used (CC p.78's Thunderer uses all 2.5); one hair over may not
  const full = Gunsmithing.designCost({ frame: 'smg', options: [{ key: 'heavyBarrel' }, { key: 'recoilCompensation', level: 2 }, { key: 'increasedPower' }] });
  t.eq('SMG FCU 1.5 fully used', full.fcu, { base: 1.5, used: 1.5, left: 0 });
  t.ok('…using exactly the base does not warn (the book\'s own example does it)', !full.warnings.some(w => /FCU/.test(w)));
  const over = Gunsmithing.designCost({ frame: 'smg', options: [{ key: 'heavyBarrel' }, { key: 'recoilCompensation', level: 2 }, { key: 'increasedPower' }, { key: 'improvedConcealability' }] });
  t.ok('…a quarter over warns (the mod cannot be made)', over.warnings.some(w => /over the base FCU/.test(w)));
  t.is('fcuOverrun: at base is fine', Gunsmithing.fcuOverrun(1.5, 1.5), false);
  t.is('fcuOverrun: over base', Gunsmithing.fcuOverrun(1.5, 1.75), true);

  // Mounts
  const two = Gunsmithing.designCost({ frame: 'shotgun', mods: [{ key: 'gasVent', choice: 'II' }, { key: 'silencer' }] });
  t.ok('two barrel mods warn', two.warnings.some(w => /barrel mount/.test(w)));
  t.ok('a gun with no mount warns', Gunsmithing.designCost({ frame: 'holdOut', mods: [{ key: 'bipod' }] }).warnings.some(w => /no under mount/.test(w)));
  t.ok('a top|under mod takes the free one, three of them overrun', Gunsmithing.designCost({ frame: 'lightPistol', mods: [{ key: 'laserSight' }, { key: 'rangeFinder' }, { key: 'ultrasoundSight' }] }).warnings.some(w => /No free top or under/.test(w)));
  t.ok('a bipod on an SMG warns', Gunsmithing.designCost({ frame: 'smg', mods: [{ key: 'bipod' }] }).warnings.some(w => /cannot go/.test(w)));

  // Option lists, caps, incompatibilities
  t.is('Bullpup is not on the hold-out list', Gunsmithing.optionAllowed('holdOut', 'bullpup', 1).ok, false);
  t.ok('…and says so', /not on the Hold-Out Pistol/.test(Gunsmithing.optionAllowed('holdOut', 'bullpup', 1).warn));
  t.is('Increased Power 1 on a hold-out is fine', Gunsmithing.optionAllowed('holdOut', 'increasedPower', 1).ok, true);
  t.is('…2 is over its cap', Gunsmithing.optionAllowed('holdOut', 'increasedPower', 2).ok, false);
  t.eq('Ceramic caps at the book max 3 on a sniper rifle, 4 warns', [3, 4].map(l => Gunsmithing.optionAllowed('sniperRifle', 'ceramic', l).ok), [true, false]);
  t.eq('a hold-out takes only a break action loading', [Gunsmithing.optionAllowed('holdOut', 'ammoLoading', 1, 'break').ok, Gunsmithing.optionAllowed('holdOut', 'ammoLoading', 1, 'belt').ok], [true, false]);
  t.is('an SMG may not take SS', Gunsmithing.optionAllowed('smg', 'firingMode', 1, 'SS').ok, false);
  t.is('…but may take BF/FA (order does not matter)', Gunsmithing.optionAllowed('smg', 'firingMode', 1, 'FA/BF').ok, true);
  t.ok('Bullpup + Improved Concealability warns', Gunsmithing.designCost({ frame: 'shotgun', options: [{ key: 'bullpup' }, { key: 'improvedConcealability' }] }).warnings.some(w => /Bullpup/.test(w)));
  t.ok('Ceramic + Custom Finish warns', Gunsmithing.designCost({ frame: 'lightPistol', options: [{ key: 'ceramic' }], mods: [{ key: 'customFinish' }] }).warnings.some(w => /Custom Finish/.test(w)));
  t.ok('a laser sight with a smartgun warns', Gunsmithing.designCost({ frame: 'smg', mods: [{ key: 'laserSight' }, { key: 'smartgunInternal' }] }).warnings.some(w => /smartlink/.test(w)));
  t.ok('a range finder with imaging warns', Gunsmithing.designCost({ frame: 'smg', mods: [{ key: 'rangeFinder' }, { key: 'imagingSystems', choice: 'mag1' }] }).warnings.some(w => /range finder/.test(w)));
  t.ok('High-Velocity needs BF and FA (a hold-out lacks them)', Gunsmithing.designCost({ frame: 'holdOut', options: [{ key: 'highVelocity' }] }).warnings.some(w => /burst-fire and full-auto/.test(w)));
  t.ok('Selectable Clip warns on a non-clip load', Gunsmithing.designCost({ frame: 'shotgun', options: [{ key: 'selectableClip' }] }).warnings.some(w => /clip load/.test(w)));

  // (r) FCU only when permanent
  t.is('a silencer\'s (r) FCU counts when permanent', Gunsmithing.fcuOf('silencer', { permanent: true }), -0.25);
  t.is('…and not when bolted on', Gunsmithing.fcuOf('silencer', { permanent: false }), 0);
  t.is('a gas vent is not (r): always counts', Gunsmithing.fcuOf({ key: 'gasVent', choice: 'IV' }, { permanent: false }), -1);
  t.is('a bolt-on silencer uses no FCU in a design', Gunsmithing.designCost({ frame: 'lightPistol', mods: [{ key: 'silencer', permanent: false }] }).fcu.used, 0);

  // Pricing, install, parts search
  t.is('a silencer customises for 100 DP x 8 = 800¥', Gunsmithing.customPrice('silencer'), 800);
  t.is('…a high laser sight 280 x 8', Gunsmithing.customPrice('laserSight', 'high'), 2240);
  t.is('…an internal smartgun on an SMG is its DPV (100 x 8)', Gunsmithing.customPrice('smartgunInternal', 'standard', { frame: 'smg' }), 800);
  t.is('…and 1.5x for a smartlink-2', Gunsmithing.customPrice('smartgunInternal', 'sl2', { frame: 'smg' }), 1200);
  t.is('Extended Clip is 2 DP a round', Gunsmithing.dpOf('extendedClip', { rounds: 30 }), 60);
  t.is('install: 24 h / 3 successes', Gunsmithing.installHours(24, 3), 8);
  t.is('…to a tenth (24 / 7)', Gunsmithing.installHours(24, 7), 3.4);
  t.is('…a failure takes the base', Gunsmithing.installHours(24, 0), 24);
  t.eq('parts search without a shop: TN 4, 24 h', Gunsmithing.partsSearch('silencer'), { tn: 4, hours: 24 });
  t.eq('…with a shop: TN 3, half the time', Gunsmithing.partsSearch('silencer', { shop: true }), { tn: 3, hours: 12 });
  t.is('…half rounds up', Gunsmithing.partsSearch({ tn: 4, baseHours: 25 }, { shop: true }).hours, 13);

  // Firing modes are bought one at a time
  t.is('SMG SA/BF to BF/FA pays FA and gets SA back: +115 DP', Gunsmithing.firingModeDp('smg', 'BF/FA'), 115);
  t.is('…in a design', Gunsmithing.designCost({ frame: 'smg', options: [{ key: 'firingMode', choice: 'BF/FA' }] }).dpv, 215);
  t.is('dropping BF from a machine pistol to FA: FA bought, SA and BF returned', Gunsmithing.firingModeDp('machinePistol', 'FA'), 120 - 105);
  t.is('light pistol SA to SS returns 10', Gunsmithing.firingModeDp('lightPistol', 'SS'), -10);
  t.is('a mode with BF/FA costs 2 FCU on an SMG vs the frame\'s 1', Gunsmithing.designCost({ frame: 'smg', options: [{ key: 'firingMode', choice: 'BF/FA' }] }).fcu.used, 1);

  // Other option maths
  t.is('Ammo Loading Cylinder on a clip gun returns the clip DP: 8 - 10', Gunsmithing.optionEffect('heavyPistol', { key: 'ammoLoading', choice: 'cylinder' }).dp, -2);
  t.eq('Improved Ammo Capacity 8 rounds: 16 DP, -1 FCU, -2 conceal', (e => [e.dp, e.fcu, e.conceal])(Gunsmithing.optionEffect('heavyPistol', { key: 'improvedAmmoCapacity', level: 8 })), [16, -1, -2]);
  t.ok('…over the cylinder max of 7 warns', Gunsmithing.designCost({ frame: 'heavyPistol', options: [{ key: 'ammoLoading', choice: 'cylinder' }, { key: 'improvedAmmoCapacity', level: 8 }] }).warnings.some(w => /maximum of 7/.test(w)));
  t.eq('Increased Power 2 on a shotgun: +160 DP, power 10, weight +0.5', (d => [d.dpv - 130, d.power, d.weight - 4.5])(Gunsmithing.designCost({ frame: 'shotgun', options: [{ key: 'increasedPower', level: 2 }] })), [160, 10, 0.5]);
  t.is('Improved Concealability raises concealability', Gunsmithing.designCost({ frame: 'holdOut', options: [{ key: 'improvedConcealability', level: 2 }] }).conceal, 10);
  t.is('a frame with no concealability stays null', Gunsmithing.designCost({ frame: 'lmg' }).conceal, null);
  t.eq('data present', [Object.keys(MODIFICATIONS).length > 25, Object.keys(DESIGN_OPTIONS).length >= 19, !!OPTIONS_BY_FRAME.sportRifle], [true, true, true]);

  // ── TODO 360 ─────────────────────────────────────────────────────────────────────────────────────────
  // The CC p.78 worked example — the Ares Thunderer, every figure the page prints (figures only, no prose).
  const thunder = {
    frame: 'shotgun',
    options: [{ key: 'ammoLoading', choice: 'clip' }, { key: 'firingMode', choice: 'SA/BF' }, { key: 'heavyBarrel' }, { key: 'increasedPower', level: 2 },
      { key: 'selectableClip' }, { key: 'metahumanDesign' }],
  };
  const step2 = Gunsmithing.designCost(thunder);
  t.eq('Thunderer after the options: DPV 475, FCU .25 left, Power 10, weight 6.1, conceal 1',
    [step2.dpv, step2.fcu.left, step2.power, step2.weight, step2.conceal], [475, 0.25, 10, 6.1, 1]);
  t.is('…no warnings', step2.warnings.length, 0);
  const finished = Gunsmithing.designCost({ ...thunder, options: [...thunder.options, { key: 'improvedAmmoCapacity', level: 10 }],
    mods: [{ key: 'foregrip' }, { key: 'shockHipPads', choice: 'shock' }] });
  t.eq('Thunderer finished: 585 DPV, ¥2,925, RC 3', [finished.dpv, finished.nuyen, finished.rc], [585, 2925, 3]);
  t.is('…with the GM\'s Street Index 3 the book prices it at 8,775¥', finished.nuyen * 3, 8775);

  // Checked against the printed page (CC p.83, rendered): Sawed-Off weight +1 as printed; shock 2.5 / hip 2; TN/time 3/2.
  t.eq('Sawed-Off Barrel as printed: weight +1, TN 3, 2 h, DP 8, Power -1, Conceal +2', (d => [d.weight, d.tn, d.baseHours, d.dp, d.power, d.conceal])(MODIFICATIONS.sawedOff), [1, 3, 2, 8, -1, 2]);
  t.eq('Shock/Hip Pads: shock 2.5 kg, hip 2 kg, 3/2 h, DP 40', [MODIFICATIONS.shockHipPads.choices.shock.weight, MODIFICATIONS.shockHipPads.choices.hip.weight, MODIFICATIONS.shockHipPads.tn, MODIFICATIONS.shockHipPads.baseHours, MODIFICATIONS.shockHipPads.dp], [2.5, 2, 3, 2, 40]);
  t.ok('Full-Auto and a sawed-off barrel cannot be designed in (CC p.78)', ['fullAuto', 'sawedOff'].every(k => Gunsmithing.designCost({ frame: 'shotgun', mods: [{ key: k }] }).warnings.some(w => /cannot be built into a design/.test(w))));

  // A stock gun: frame by category, FCU from installed mods, warnings per install
  t.eq('category to frame', ['SMG', 'LPist', 'ShtG', 'Carb'].map(c => Gunsmithing.frameOfCategory(c)), ['smg', 'lightPistol', 'shotgun', null]);
  const gun = (extra = {}, installed = []) => ({ name: 'Test Gun', system: { category: 'SMG', installed, ...extra } });
  t.eq('a stock SMG has the SMG frame\'s 1.5 FCU, none used', (f => [f.base, f.used, f.left])(Gunsmithing.gunFcu(gun())), [1.5, 0, 1.5]);
  t.is('the gun\'s own FCU field beats the frame', Gunsmithing.gunFcu(gun({ fcu: 3 })).base, 3);
  t.is('an unmapped category with no field has no base', Gunsmithing.gunFcu(gun({ category: 'Carb' })).base, null);
  const vent = { _id: 'a', name: 'Gas Vent III (Weapon)' };
  const sil = { _id: 'b', name: 'Silencer (Weapon)' };
  t.is('a gas vent III uses .75', Gunsmithing.gunFcu(gun({}, [vent])).used, 0.75);
  t.is('a bolt-on silencer ("(r)") uses none', Gunsmithing.gunFcu(gun({}, [sil])).used, 0);
  t.is('…built in it uses .25', Gunsmithing.gunFcu(gun({}, [{ ...sil, flags: { The2ndChumming3e: { gunsmith: { key: 'silencer', permanent: true } } } }])).used, 0.25);
  t.is('an integral mod is the gun as printed — not counted', Gunsmithing.gunFcu(gun({}, [{ ...vent, flags: { The2ndChumming3e: { integral: true } } }])).used, 0);
  t.ok('a mod it cannot name is listed, not counted', Gunsmithing.gunFcu(gun({}, [{ name: 'Mystery Box' }])).unknown.includes('Mystery Box'));
  const rated = rating => ({ name: 'Gas Vent (Weapon)', system: { rating } });
  t.eq('the shipped vent\'s level is its Rating (CC p.81)', [1, 2, 3, 4].map(r => Gunsmithing.modOf(rated(r)).choice), ['II', 'II', 'III', 'IV']);
  t.eq('…a level in the name wins', Gunsmithing.modOf({ name: 'Gas Vent II (Weapon)', system: { rating: 4 } }).choice, 'II');
  t.is('…and it counts that level\'s FCU', Gunsmithing.gunFcu(gun({}, [{ _id: 'r', ...rated(4) }])).used, 1);
  t.ok('…and warns by it', Gunsmithing.installWarnings(gun({}, [{ _id: 'r', ...rated(3) }]), rated(4)).some(w => /needs 1 FCU/.test(w)));
  t.eq('Gas Vent IV by name', Gunsmithing.modOfName('Gas Vent IV (Weapon)'), { key: 'gasVent', choice: 'IV' });
  t.ok('installing a gas vent IV (1 FCU) after a vent III (.75) in a 1.5 SMG warns', Gunsmithing.installWarnings(gun({}, [vent]), { name: 'Gas Vent IV (Weapon)' }).some(w => /FCU/.test(w)));
  t.is('…one that fits does not', Gunsmithing.installWarnings(gun(), { name: 'Gas Vent II (Weapon)' }).length, 0);
  t.ok('a tripod on an SMG warns', Gunsmithing.installWarnings(gun(), { name: 'Tripod (Weapon)' }).some(w => /not for the Submachine/.test(w)));
  t.ok('a sawed-off barrel warns about the kit', Gunsmithing.installWarnings(gun({ category: 'ShtG' }), { name: 'Sawed-Off Shotgun Barrel' }).some(w => /\+1 to every target/.test(w)));

  // An unlisted modification is priced DP x 8 and carries its install test
  const up = Gunsmithing.unlistedPrice(gun(), { name: 'Voice Activation', system: { cost: 0 } });
  t.eq('Voice Activation with no price: 50 DP x 8', [up.dp, up.nuyen], [50, 400]);
  t.is('…a listed (priced) item is left to its own price', Gunsmithing.unlistedPrice(gun(), { name: 'Voice Activation', system: { cost: 700 } }), null);
  t.is('…an unknown mod is not priced', Gunsmithing.unlistedPrice(gun(), { name: 'Mystery Box', system: { cost: 0 } }), null);
  t.eq('an unlisted internal smartgun on an SMG is its frame\'s DPV (100) x 8', Gunsmithing.unlistedPrice(gun(), { name: 'Smartgun (Internal)', system: { cost: 0 } }).nuyen, 800);
  t.eq('install test: gas vent 5 / 24 h, the gun\'s skill', (x => [x.tn, x.baseHours, x.skills])(Gunsmithing.installTest({ name: 'Gas Vent II' }, 'Submachine Guns B/R')), [5, 24, ['Submachine Guns B/R']]);
  t.eq('…two skills means two tests', Gunsmithing.installTest({ name: 'Smartgun (Internal)' }, 'Pistols B/R').skills, ['Electronics B/R', 'Pistols B/R']);

  // Design from a frame builds an item (DPV x 5)
  const built = Gunsmithing.buildItem({ name: 'My SMG', frame: 'smg', options: [{ key: 'recoilCompensation', level: 1 }], mods: [{ key: 'laserSight', choice: 'low' }, { key: 'silencer' }] });
  t.eq('built item: name, category, cost = DPV x 5', [built.item.name, built.item.system.category, built.item.system.cost, built.dpv * 5], ['My SMG', 'SMG', built.dpv * 5, built.dpv * 5]);
  t.eq('…damage 6M, mode SA/BF, 20 rounds in a clip, RC 1 (the option)', [built.item.system.damage, built.item.system.mode, built.item.system.ammunition, built.item.system.recoilMod], ['6M', 'SA/BF', '20(c)', 1]);
  t.eq('…its mods are installed as integral, tagged for FCU', built.item.system.installed.map(m => [m.flags.The2ndChumming3e.integral, m.flags.The2ndChumming3e.gunsmith.key]), [[true, 'laserSight'], [true, 'silencer']]);
  t.ok('…laser sight flag set, FCU is the frame\'s base', built.item.system.laserSight === true && built.item.system.fcu === 1.5);
  t.is('…and Availability / Street Index are left for the GM', built.item.system.availability + built.item.system.streetIndex, '');
  t.is('a taser frame builds Stun damage', Gunsmithing.buildItem({ frame: 'taser' }).item.system.damage, '10S');
}
