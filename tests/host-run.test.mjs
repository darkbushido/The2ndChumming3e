/** The Matrix Defragged host run · TODO 120 · MDF p.8, pp.15-17, p.26-27. Pure rules. */
import { HostRun, LOGOFF } from '../scripts/data/host-run.mjs';
import { BOOK } from '../scripts/data/ic-damage.mjs';

export const name = 'host-run';

const nodes = [
  { id: 'san', abbreviation: 'SAN' }, { id: 'spu', abbreviation: 'SPU' }, { id: 'io', abbreviation: 'I/O' },
  { id: 'ds', abbreviation: 'DS' }, { id: 'cpu', abbreviation: 'CPU' },
];
const pathways = [
  { fromId: 'san', toId: 'spu' }, { fromId: 'san', toId: 'io' },
  { fromId: 'spu', toId: 'ds' }, { fromId: 'spu', toId: 'cpu', blocked: true },
];

export async function run(t) {
  // The run on a Combat.
  t.eq('no flag → no run', HostRun.of({}), null);
  t.eq('a flag without a host is no run', HostRun.of({ hostRun: { hostId: '' } }), null);
  t.eq('startFlags round-trips', HostRun.of(HostRun.startFlags('H1', 3)), { hostId: 'H1', startedRound: 3 });

  // Who is in it.
  const pc = (mode, host = 'H1') => ({ type: 'character', system: { activeHostId: host, matrixUserMode: mode } });
  t.eq('a VR-Hot decker on the host', HostRun.roleOf(pc('VR-Hot'), 'H1'), 'decker');
  t.eq('an AR decker too — any user mode (maintainer)', HostRun.roleOf(pc('AR'), 'H1'), 'decker');
  t.eq('a decker on another host is not', HostRun.roleOf(pc('VR-Hot', 'H2'), 'H1'), null);
  t.eq('an NPC decker counts', HostRun.roleOf({ type: 'npc', system: { activeHostId: 'H1' } }, 'H1'), 'decker');
  t.eq('deployed IC on the host', HostRun.roleOf({ type: 'ic', system: { activeHostId: 'H1', deployed: true } }, 'H1'), 'ic');
  t.eq('stocked, undeployed IC is not', HostRun.roleOf({ type: 'ic', system: { activeHostId: 'H1', deployed: false } }, 'H1'), null);
  t.eq('an agent on the host acts as IC', HostRun.roleOf({ type: 'agent', system: { activeHostId: 'H1' } }, 'H1'), 'ic');
  t.eq('in the Matrix on no host → outside (offered Logon)', HostRun.roleOf(pc('VR-Cold', ''), 'H1'), 'outside');
  t.eq('not in the Matrix at all → null', HostRun.roleOf(pc('', ''), 'H1'), null);
  t.eq('a vehicle never', HostRun.roleOf({ type: 'vehicle', system: { activeHostId: 'H1' } }, 'H1'), null);

  // Movement along pathways — either direction, adjacent only.
  t.eq('SPU reaches SAN, DS and CPU', HostRun.adjacent(nodes, pathways, 'spu').map(n => n.id).sort(), ['cpu', 'ds', 'san']);
  t.eq('pathways run both ways', HostRun.adjacent(nodes, pathways, 'io').map(n => n.id), ['san']);
  t.eq('no node → nowhere', HostRun.adjacent(nodes, pathways, ''), []);
  const moves = HostRun.moveOptions({ nodes, pathways, nodeId: 'spu', marks: ['ds'] });
  t.eq('a marked node has no warning', moves.find(m => m.id === 'ds').warn, []);
  t.ok('an unmarked node warns, citing Access Node p.16', /Access Node, MDF p\.16/.test(moves.find(m => m.id === 'san').warn.join()));
  t.ok('a blocked pathway is listed with a warning, not dropped', moves.find(m => m.id === 'cpu').warn.some(w => /blocked/.test(w)));

  const said = role => (role === 'ic' ? HostRun.icActions({ moves: HostRun.adjacent(nodes, pathways, 'spu') }) : HostRun.deckerActions({ loggedOn: true, node: nodes[0], moves })).filter(a => /blocked/.test(a.label)).map(a => a.key);
  t.eq('a decker\'s blocked Move says so on the button', said('decker'), ['move:cpu']);
  t.eq('and an IC\'s', said('ic'), ['move:cpu']);

  // Logon / Terminate Session — MDF p.15, p.17.
  t.eq('Logon is Computer vs System Rating', HostRun.logOnTest(7), { kind: 'skill', key: 'computer', tn: 7, label: 'Logon to System', page: 'MDF p.17' });
  t.eq('Terminate Session is Computer vs 4', HostRun.logOffTest(false).tn, 4);
  t.eq('…and Computer', HostRun.logOffTest(false).key, 'computer');
  t.eq('Link-Locked: Willpower vs 10', [HostRun.logOffTest(true).key, HostRun.logOffTest(true).tn], ['willpower', 10]);
  t.eq('LOGOFF constants', [LOGOFF.tn, LOGOFF.lockedTn], [4, 10]);
  t.eq('a logon success offers Enter', HostRun.afterTest('logon', 1), 'enter');
  t.eq('a logon failure offers a retry, nothing else', HostRun.afterTest('logon', 0), 'retry');
  t.eq('a logoff success offers Leave', HostRun.afterTest('logoff', 2), 'leave');
  t.eq('a failed logoff offers Dumpshock (p.27)', HostRun.afterTest('logoff', 0), 'dumpshock');

  // The decker's list.
  const node = { prompts: [{ name: 'Download Data', test: 'Hacking vs Sys/Sec' }, { name: 'Scan' }] };
  const keys = HostRun.deckerActions({ node, moves }).map(a => a.key);
  t.eq('prompts, hack, cybercombat, moves, log off — in that order', keys,
    ['prompt:0', 'prompt:1', 'hack', 'cybercombat', ...moves.map(m => `move:${m.id}`), 'logoff']);
  t.eq('not logged on → only Logon', HostRun.deckerActions({ loggedOn: false }).map(a => a.key), ['logon']);
  t.ok('a move with warnings shows them', HostRun.deckerActions({ moves }).find(a => a.key === 'move:san').hint.startsWith('⚠'));

  // The IC's list.
  const sparky = HostRun.icActions({ book: BOOK.Sparky, moves: [] }).map(a => a.key);
  t.eq('Sparky: Attack and Killjoy', sparky, ['attack', 'attack-bio']);
  const looper = HostRun.icActions({ book: BOOK.Looper, moves: [{ id: 'x', name: 'DS' }] });
  t.eq('Looper: Attack, Instance, Move', looper.map(a => a.key), ['attack', 'ability:0', 'move:x']);
  t.eq('the ability names its action and test', looper[1].hint, 'Complex · Hacking vs Sys/Sec');
  t.eq('an IC the book never printed still attacks', HostRun.icActions({}).map(a => a.key), ['attack']);

  // Warn, never refuse.
  t.eq('on turn, first action: no warning', HostRun.actionWarnings({ actedThisPass: 0, onTurn: true }), []);
  t.eq('a second action this pass warns', HostRun.actionWarnings({ actedThisPass: 1 }).length, 1);
  t.ok('out of turn warns', /not this icon/.test(HostRun.actionWarnings({ onTurn: false })[0]));
  t.eq('the turn key names the slot', HostRun.turnKey('c', 2, 5, 'x'), 'c|2|5|x');
}
