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

  // FCU: at base is already too much
  const over = Gunsmithing.designCost({ frame: 'smg', options: [{ key: 'heavyBarrel' }, { key: 'recoilCompensation', level: 2 }, { key: 'increasedPower' }] });
  t.eq('SMG FCU 1.5 fully used', over.fcu, { base: 1.5, used: 1.5, left: 0 });
  t.ok('…at the base FCU warns (the mod cannot be made)', over.warnings.some(w => /FCU/.test(w)));
  t.ok('…one hair under does not', !Gunsmithing.designCost({ frame: 'smg', options: [{ key: 'heavyBarrel' }, { key: 'recoilCompensation', level: 2 }] }).warnings.length);
  t.is('fcuOverrun: at base', Gunsmithing.fcuOverrun(1.5, 1.5), true);
  t.is('fcuOverrun: under base', Gunsmithing.fcuOverrun(1.5, 1.25), false);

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
}
