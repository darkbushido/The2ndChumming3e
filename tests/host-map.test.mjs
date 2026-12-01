/** The visual host map, Defragged phase · TODO 307. The pure model, and source checks on the window. */
import { readFileSync } from 'node:fs';
import { HostMap } from '../scripts/data/host-map.mjs';

export const name = 'host-map';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

const host = {
  id: 'H', name: 'Ares Node',
  system: {
    systemRating: 8, securityTierName: 'Red', securityTierThreshold: 4, securityTierColor: '#cc2222',
    overwatchCurrent: 3, alertCount: 1,
    nodes: [{ id: 'a', abbreviation: 'SAN', iconShape: 'rectangle', x: 100, y: 10 }, { id: 'b', abbreviation: 'CPU', iconShape: 'circle', x: 0, y: 0 }],
    pathways: [{ fromId: 'a', toId: 'b', blocked: true }, { fromId: 'a', toId: 'gone' }],
    stockedIC: [{ actorId: 'k' }],
  },
};
const ic = [
  { id: 'k', name: 'Killer', type: 'ic', system: { rating: 6, deployed: false, activeHostId: '' } },
  { id: 'b1', name: 'Blaster', type: 'ic', system: { rating: 5, deployed: true, activeHostId: 'H', currentMatrixNode: 'b' } },
  { id: 'b2', name: 'Tracker', type: 'ic', system: { rating: 4, deployed: true, activeHostId: 'H', currentMatrixNode: 'b' } },
  { id: 'x', name: 'Lost', type: 'ic', system: { rating: 3, deployed: true, activeHostId: 'H', currentMatrixNode: '' } },
];
const users = [{ id: 'd', name: 'FastJack', system: { matrixUserMode: 'VR-Hot', activeHostId: 'H', currentMatrixNode: 'a' } }];

export async function run(t) {
  const m = HostMap.build(host, ic, users);
  t.eq('header: Sys/Sec as the host sheet writes it', m.sysSec, '8/Red(4)');
  t.eq('node centres use the host sheet\'s shape sizes', m.nodes.map(n => [n.cx, n.cy]), [[140, 35], [30, 30]]);
  t.eq('a pathway to a missing node is dropped', m.pathways.length, 1);
  t.eq('a blocked pathway is marked', m.pathways[0].blocked, true);
  t.eq('stocked vs deployed', m.ic.map(i => i.state), ['stocked', 'deployed', 'deployed', 'deployed']);
  t.eq('a stocked IC is not drawn on a node', m.ic[0].x, undefined);
  t.ok('two IC on one node are spread apart', m.ic[1].x !== m.ic[2].x);
  t.eq('the decker shows its user mode', m.deckers[0].mode, 'VR-Hot');
  t.eq('deployed but on no node → listed off-map', m.offMap.map(i => i.name), ['Lost']);
  t.eq('alert label', m.alertLabel, 'Active Alert');
  t.eq('the track: 3 filled, box 10 is Convergence', [m.track.filter(b => b.filled).length, m.track[9].convergence], [3, true]);
  t.eq('the track clamps at 10', HostMap.track(14).filter(b => b.filled).length, 10);
  t.eq('an IC deployed on ANOTHER host reads stocked here',
    HostMap.build(host, [{ id: 'z', name: 'Z', type: 'ic', system: { deployed: true, activeHostId: 'OTHER' } }]).ic[0].state, 'stocked');

  t.ok('watches the host', HostMap.watches('H', { id: 'H' }));
  t.ok('watches a decker on it', HostMap.watches('H', { id: 'd', type: 'character', system: { activeHostId: 'H' } }));
  t.ok('watches IC', HostMap.watches('H', { id: 'i', type: 'ic', system: {} }));
  t.ok('ignores an unrelated character', !HostMap.watches('H', { id: 'c', type: 'character', system: { activeHostId: 'X' } }));

  // The window: shows and offers, never rolls; live; one per host.
  const w = read('scripts/SR3EHostMap.js');
  t.ok('no Handlebars, ApplicationV2', w.includes('extends foundry.applications.api.ApplicationV2') && !/\.hbs|Handlebars/.test(w));
  t.ok('the only roll is the IC\'s own attack dialog, GM-only', (w.match(/roll\w*\(/g) ?? []).every(r => r === 'rollICAttack(') && /_onAttackIC[\s\S]{0,120}if \(!game\.user\.isGM\) return;/.test(w));
  t.ok('never writes a document', !/\.update\(|createEmbeddedDocuments|ChatMessage\.create/.test(w));
  t.ok('one window per host', w.includes('SR3EHostMap.instances.get(host.id)'));
  const sr = read('scripts/sr3e.js');
  t.ok('redraws on updateActor', sr.includes("Hooks.on('updateActor', (actor, changed) => SR3EHostMap.onActorUpdate(actor, changed));"));
  t.ok('…including a decker who just left the host', w.includes("'activeHostId' in changed.system"));
  const block = sr.slice(sr.indexOf(".sr-hostmap-open-btn'"), sr.indexOf(".sr-hostmap-open-btn'") + 500);
  t.ok('the chat Open button goes through _checkBtn', block.includes("_checkBtn(btn, mid, 'hostmapopen', i)"));
  const sheet = read('scripts/sheets/SR3EHostSheet.js');
  t.ok('the host sheet opens it and can post it to the table', sheet.includes('data-action="openHostMap"') && sheet.includes('class="sr-hostmap-open-btn"'));
}
