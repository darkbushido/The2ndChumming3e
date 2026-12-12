/**
 * One primary drone, and firing only from it — scripts/data/primary-drone.mjs, TODO 237
 * (rules check drones.md #12, #66).
 *   SR3 p.154: only one drone in primary mode.  SR3 p.157: jumped into a primary drone, the rigger cannot
 *   Fire a Weapon System with a secondary drone. Warn, never refuse.
 */
import { readFileSync } from 'node:fs';
import { PrimaryDrone } from '../scripts/data/primary-drone.mjs';

export const name = 'primary-drone';

const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  const fleet = [
    { id: 'd1', name: 'Doberman', rigger: 'rx', mode: 'vcr' },
    { id: 'd2', name: 'Roto-drone', rigger: 'rx', mode: 'rcd' },
    { id: 'd3', name: 'Other rigger drone', rigger: 'ry', mode: 'vcr' },
    { id: 'd4', name: 'Autopilot', rigger: '', mode: '' },
  ];
  t.is('the VCR drone is the primary', PrimaryDrone.primaryOf(fleet, 'rx')?.id, 'd1');
  t.is("another rigger's VCR drone is not mine", PrimaryDrone.primaryOf(fleet, 'ry')?.id, 'd3');
  t.is('no rigger, no primary', PrimaryDrone.primaryOf(fleet, ''), null);

  t.is('jumping into d2 demotes d1 only', PrimaryDrone.toDemote(fleet, 'rx', 'd2').join(), 'd1');
  t.is("…not the other rigger's drone, nor the new primary", PrimaryDrone.toDemote(fleet, 'rx', 'd1').join(), '');

  t.ok('a secondary drone firing while jumped into another is warned',
    /Doberman.*SR3 p\.157/.test(PrimaryDrone.fireWarning(fleet[1], fleet) ?? ''));
  t.is('the primary itself fires freely', PrimaryDrone.fireWarning(fleet[0], fleet), null);
  t.is('an autopilot drone is not warned', PrimaryDrone.fireWarning(fleet[3], fleet), null);
  const chair = fleet.map(v => (v.rigger === 'rx' ? { ...v, mode: 'rcd' } : v));
  t.is("captain's chair (none jumped into) is not warned (p.154)", PrimaryDrone.fireWarning(chair[1], chair), null);

  t.is('roster keeps only vehicles, as plain rows',
    JSON.stringify(PrimaryDrone.roster([{ type: 'character', id: 'rx' },
      { type: 'vehicle', id: 'v', name: 'V', system: { driverActorId: 'rx', controlMode: 'vcr' } }])),
    JSON.stringify([{ id: 'v', name: 'V', rigger: 'rx', mode: 'vcr' }]));

  // Source-level: both VCR buttons demote, the weapon roll warns and writes the card line.
  const veh = read('scripts/sheets/SR3EVehicleSheet.js');
  t.ok("vehicle sheet's VCR button demotes the rigger's other primary", /_onSetVcrMode[\s\S]{0,400}PrimaryDrone\.toDemote/.test(veh));
  t.ok('vehicle sheet shows the primary', veh.includes('sr-primary-drone'));
  const item = read('scripts/documents/SR3EItem.js');
  t.ok('vehicle weapon roll asks fireWarning and toasts it', /PrimaryDrone\.fireWarning[\s\S]{0,300}ui\.notifications\.warn/.test(item));
  t.ok('…and puts it on the card label', item.includes("primaryWarn ? ` — ⚠"));
  t.ok('combat tracker tags the primary', read('scripts/sr3e.js').includes("'sr-primary-drone'"));
}
