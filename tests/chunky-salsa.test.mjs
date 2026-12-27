/**
 * The Chunky Salsa effect read off the map · SR3 p.119 (TODO 204). Pure rules in scripts/data/chunky-salsa.mjs; the Foundry side is
 * checked at source level.
 *
 * ⚠ Fixtures are chosen so the wrong readings differ: a blast of 10 meeting a wall 2 m off has Power 8 there — against a Barrier
 * Rating 4 (twice = 8) it only DAMAGES the wall, which holds; against rating 2 (twice = 4) it breaches and the wall falls. A
 * rebound is `2W − D` for an actor between the blast and the wall (not `2W + D`).
 */
import { ChunkySalsa as C } from '../scripts/data/chunky-salsa.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'chunky-salsa';
const wall = (x1, y1, x2, y2, extra = {}) => ({ x1, y1, x2, y2, rating: null, holds: true, ...extra });

export async function run(t) {
  /* ── Scene to metres ───────────────────────────────────────────────────────── */
  t.eq('scene pixels become metres from the centre (50 px per metre)', C.toMetres({ x: 1150, y: 1100 }, { x: 1000, y: 1000 }, 50), { x: 3, y: 2 });
  t.eq('a point left of and above the centre is negative', C.toMetres({ x: 900, y: 950 }, { x: 1000, y: 1000 }, 50), { x: -2, y: -1 });

  /* ── Reach and clipping ────────────────────────────────────────────────────── */
  t.is('Power 10 at -1/m reaches 10 m', C.reach(10, 1), 10);
  t.is('a defensive grenade (-2/m) reaches 5 m', C.reach(10, 2), 5);
  const long = C.clipToReach({ x1: -10, y1: 2, x2: 10, y2: 2 }, 5);
  t.ok('a long wall is clipped to the blast circle', Math.abs(long.x2 - Math.sqrt(21)) < 1e-9);
  t.ok('…and says it was clipped', long.clipped);
  t.is('a wall out of reach is dropped', C.clipToReach({ x1: -10, y1: 6, x2: 10, y2: 6 }, 5), null);
  t.ok('a wall wholly inside is not clipped', !C.clipToReach({ x1: 1, y1: 1, x2: 2, y2: 1 }, 5).clipped);
  const np = C.nearestPoint(long);
  t.eq('clipping keeps the nearest point', [Math.round(np.x * 1e6) / 1e6, np.y], [0, 2]);

  /* ── Does it fall? · p.119, p.124 ──────────────────────────────────────────── */
  t.ok('Power 8 against BR 4 (twice = 8) only damages: the wall holds', C.holdsAt(8, 4).holds);
  t.is('…and says damage', C.holdsAt(8, 4).result, 'damage');
  t.ok('Power 8 against BR 2 (twice = 4) breaches: the wall falls', !C.holdsAt(8, 2).holds);
  t.ok('Power 3 against BR 4 does nothing (under half of 8)', C.holdsAt(3, 4).holds);
  t.is('no effect is named', C.holdsAt(3, 4).result, 'no_effect');
  const un = C.holdsAt(20, null);
  t.eq('an unrated wall is assumed to hold and says so', [un.holds, un.unrated], [true, true]);
  t.is('BR 0 is a rating, not "unrated"', C.holdsAt(5, 0).unrated, false);

  /* ── Seeding from the scene ────────────────────────────────────────────────── */
  const sc = (walls, extra = {}) => C.seed({ centre: { x: 1000, y: 1000 }, pxPerMetre: 100, power: 10, falloff: 1, walls, ...extra });
  const s = sc([
    { id: 'a', c: [800, 1200, 1200, 1200], rating: 4 },     // 2 m south, long: clipped, BR 4 → holds
    { id: 'b', c: [1300, 900, 1300, 1100], rating: 2 },     // 3 m east, BR 2, Power 7 there → falls
    { id: 'c', c: [3000, 900, 3000, 1100], rating: 4 },     // 20 m away
    { id: 'd', c: [1000, 100, 1100, 100] },                 // 9 m north, unrated, Power 1 there
  ]);
  t.eq('walls within reach, nearest first', s.walls.map(w => w.id), ['a', 'b', 'd']);
  t.is('a wall 20 m off is left out', s.walls.some(w => w.id === 'c'), false);
  t.ok('Power at the wall is the blast less the distance', Math.abs(s.walls[0]?.atWall - 8) < 1e-9);
  t.ok('BR 4 at Power 8 holds', s.walls[0]?.holds);
  t.ok('BR 2 at Power 7 falls', !s.walls[1]?.holds);
  t.ok('an unrated wall holds and is flagged', s.walls[2]?.holds && s.walls[2]?.unrated);
  t.eq('the wall endpoints are metres from the centre', [s.walls[1]?.x1, s.walls[1]?.y1, s.walls[1]?.x2, s.walls[1]?.y2], [3, -1, 3, 1]);
  const edge = sc([{ id: 'e', c: [2000, 900, 2000, 1100], rating: 4 }]);
  t.is('a wall exactly where the blast runs out (10 m) is left out', edge.walls.length, 0);
  const many = sc(Array.from({ length: 30 }, (_, i) => ({ id: `w${i}`, c: [1100 + i * 10, 800, 1100 + i * 10, 1200], rating: 4 })));
  t.eq('a huge scene is capped at 24 walls, the rest counted', [many.walls.length, many.dropped], [24, 6]);
  const act = sc([], { actors: [{ ref: 'Actor.x', at: { x: 1300, y: 1200 } }] });
  t.eq('actors are placed at their token offsets', act.actors, [{ ref: 'Actor.x', mx: 3, my: 2 }]);
  t.is('the reach is reported', act.reach, 10);

  /* ── Re-suggesting after the GM edits ──────────────────────────────────────── */
  const base = { ...s.walls[0], rating: 2 };
  t.ok('lowering the rating re-suggests "falls"', !C.resuggest(base, 10, 1).holds);
  t.ok('…but a flip the GM made by hand is kept', C.resuggest({ ...base, overridden: true, holds: true }, 10, 1).holds);
  t.ok('more Power at the wall breaches a wall that held', !C.resuggest({ ...s.walls[0], rating: 4 }, 14, 1).holds);

  /* ── Crossing ──────────────────────────────────────────────────────────────── */
  t.ok('a wall between the blast and the actor is crossed', C.crosses(3, 0, wall(1, -2, 1, 2)));
  t.ok('a wall beyond the actor is not', !C.crosses(3, 0, wall(5, -2, 5, 2)));
  t.ok('a wall behind the blast is not', !C.crosses(3, 0, wall(-1, -2, -1, 2)));
  t.ok('a wall that ends short of the line is not', !C.crosses(3, 0, wall(1, 1, 1, 2)));

  /* ── The waves · p.119 ─────────────────────────────────────────────────────── */
  const beyond = wall(5, -5, 5, 5);
  const w1 = C.waves(3, 0, [beyond], 10, 1);
  t.eq('an actor 3 m out, a wall 5 m out: direct 7 and a rebound of 10 − (2·5 − 3) = 3', w1.map(w => w.power), [7, 3]);
  t.is('the rebound travelled 7 m', w1[1]?.path, 7);
  t.is('the two waves are COMBINED', C.total(w1), 10);
  t.is('the book example: 6 then 2 is 8', C.total([{ power: 6 }, { power: 2 }]), 8);
  const behindBlast = wall(-1, -5, -1, 5);
  const w2 = C.waves(3, 0, [behindBlast], 10, 1);
  t.eq('a wall on the far side of the blast: path 2W + D = 5, Power 5', [w2[1]?.power, w2[1]?.path], [5, 5]);
  const w3 = C.waves(3, 0, [beyond, behindBlast], 10, 1);
  t.is('two walls, two rebounds: 7 + 3 + 5', C.total(w3), 15);
  t.is('a wall that FELL does not reflect', C.waves(3, 0, [{ ...beyond, holds: false }], 10, 1).length, 1);
  t.is('so only the direct wave is left', C.total(C.waves(3, 0, [{ ...beyond, holds: false }], 10, 1)), 7);
  t.is('an actor at the centre rebounds off a wall 2 m away: path 4', C.waves(0, 0, [wall(2, -3, 2, 3)], 10, 1)[1]?.path, 4);
  t.is('a defensive grenade (-2/m) has no rebound left at 7 m', C.waves(3, 0, [beyond], 10, 2).length, 1);
  t.is('…and 10 − 2·3 is the direct wave', C.total(C.waves(3, 0, [beyond], 10, 2)), 4);
  // Fallen walls take their original rating off what gets through.
  const gone = wall(1, -2, 1, 2, { rating: 3, holds: false });
  t.is('a fallen wall in the way costs its rating (7 − 3)', C.waves(3, 0, [gone], 10, 1)[0]?.power, 4);
  t.is('a standing wall in the way does not reduce the direct wave', C.waves(3, 0, [wall(1, -2, 1, 2, { rating: 3, holds: true })], 10, 1)[0]?.power, 7);
  t.is('an unrated fallen wall costs nothing', C.waves(3, 0, [wall(1, -2, 1, 2, { holds: false })], 10, 1)[0]?.power, 7);
  t.is('a fallen wall the wave does not cross costs nothing', C.waves(3, 0, [{ ...gone, x1: 5, x2: 5 }], 10, 1)[0]?.power, 7);
  t.is('enough fallen walls leave nothing', C.waves(3, 0, [{ ...gone, rating: 9 }], 10, 1).length, 0);

  /* ── Foundry side, at source level ─────────────────────────────────────────── */
  const sr3e = readSource('scripts/sr3e.js');
  t.ok('the tool imports the rules module', /import \{ ChunkySalsa \} from '\.\/data\/chunky-salsa\.mjs'/.test(sr3e));
  t.ok('the tool seeds itself from the scene', /ChunkySalsa\.seed\(\{/.test(sr3e) && /SR3EWallBarrier\.blastWalls\(/.test(sr3e));
  t.ok('the tool computes its waves through the rules module', /ChunkySalsa\.waves\(/.test(sr3e));
  t.ok('targets are keyed by actorRef, not a bare actor id', /actorFrom\(t\.ref\)/.test(sr3e) && /actorId: a\.ref/.test(sr3e));
  t.ok('a wall verdict is re-suggested when a rating or the Power changes', /refreshWalls\(\)/.test(sr3e) && /ChunkySalsa\.resuggest\(/.test(sr3e));
  t.ok('the GM can flip a verdict (an override is kept)', /w\.overridden = true/.test(sr3e));
  const actor = readSource('scripts/documents/SR3EActor.js');
  t.ok('the grenade flow hands over the centre, the scale and each target token', /scene: \{ centre: \{ x: center\.x, y: center\.y \}, pxPerMetre: SR3EWallBarrier\.pxPerMetre\(\)/.test(actor) && /targets: hits\.map\(h => \(\{ ref: actorRef\(h\.actor\), at: h\.at \}\)\)/.test(actor));
  const wb = readSource('scripts/SR3EWallBarrier.js');
  t.ok('map walls offered skip movement-free walls and open doors', /w\.move === NONE \|\| w\.ds === OPEN/.test(wb));

  /* SR3 p.119: a blast is resisted on Impact armour, from a grenade card or from the sidebar calculator. */
  t.ok('a blast soak uses Impact armour', /payload\.useImpact === true \|\| shock\s*\|\| payload\.areaBlast === true;/.test(actor));
  t.ok('the sidebar calculator posts the soak card\'s own fields, marked as a blast',
    sr3e.includes('stagedPower: t.power, stagedLevel: t.level, isStun: false, rawDamage: `${t.power}${t.level}`, areaBlast: true'));
}
