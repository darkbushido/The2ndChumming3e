/**
 * Barrier Ratings on map walls and the holes a blast opens · SR3 p.116, p.119, p.124-125 (TODO 209).
 * Pure rules in scripts/data/wall-barrier.mjs; the Foundry side is checked at source level.
 *
 * ⚠ Fixtures are chosen so the wrong readings differ: BR 4 hit by Power 10 is 6 over the rating, and half the rating is 2,
 * so THREE increments (1.5 m) open and the rating falls by 3 — not 1; APDS on BR 7 is 3 (rounded DOWN), not 4.
 */
import { WallBarrier, FLAGS, NS } from '../scripts/data/wall-barrier.mjs';
import { Barrier } from '../scripts/data/barrier.mjs';
import { readFileSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';

export const name = 'wall-barrier';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

export async function run(t) {
  const W = WallBarrier;

  /* ── Reading a wall's rating ───────────────────────────────────────────────── */
  t.eq('a wall carries its own rating', W.read({ [FLAGS.rating]: 6, [FLAGS.material]: 'Heavy Material' }, { rating: 2 }),
    { rating: 6, material: 'Heavy Material', door: '', source: 'wall' });
  t.eq('a wall rated 0 is rated (not "unset")', W.read({ [FLAGS.rating]: 0 }, { rating: 4 }).source, 'wall');
  t.eq('an unset wall takes the scene default', W.read({}, { rating: 4, material: 'Average Material / Ballistic Glass' }),
    { rating: 4, material: 'Average Material / Ballistic Glass', door: '', source: 'scene' });
  t.eq('no wall rating and no default is unknown, not 0', [W.read({}, null).rating, W.read(undefined, null).source], [null, 'none']);

  /* ── Ammunition against a barrier · p.116 ──────────────────────────────────── */
  t.is('APDS halves the rating, rounding DOWN', W.ammo('apds', 7).adjusted, 3);
  t.is('flechette doubles it', W.ammo('flechette', 7).adjusted, 14);
  t.is('shot follows the flechette rules (p.117)', W.ammo('shot', 4).adjusted, 8);
  const ex = W.ammo('explosive', 7);
  t.eq('explosive: the attack TN is twice the rating, the barrier takes damage as at half', [ex.tnRating, ex.damageAs, ex.adjusted], [14, 3, 7]);
  t.is('EX explosive follows the explosive rules', W.ammo('exExplosive', 8).tnRating, 16);
  t.eq('regular rounds change nothing', W.ammo('regular', 5), { adjusted: 5, damageAs: 5, tnRating: null, note: '' });

  /* ── Firing through · p.124 ────────────────────────────────────────────────── */
  const ft = W.firingThrough({ power: 10, armor: 3, br: 4 });
  t.eq('Power is reduced by armour AND the adjusted rating; +8 Blind Fire', [ft.powerThrough, ft.blindFire, ft.stopped], [3, 8, false]);
  t.is('a transparent barrier has no Blind Fire modifier', W.firingThrough({ power: 10, br: 4, transparent: true }).blindFire, 0);
  const stop = W.firingThrough({ power: 5, br: 6 });
  t.eq('a rating above the Power stops the attack cold', [stop.stopped, stop.powerThrough], [true, 0]);
  t.is('APDS lowers what stops it', W.firingThrough({ power: 5, br: 6, ammoType: 'apds' }).stopped, false);

  /* ── The plan: Effect Table -> wall ────────────────────────────────────────── */
  const seg = [0, 0, 1000, 0];
  const plan = (power, extra = {}) => W.plan({ power, rating: 4, attack: 'blast', impact: { x: 500, y: 7 }, pxPerMetre: 100, segment: seg, ...extra });
  t.is('Power under half the (×2 blast) rating: no effect', plan(3).changes, false);   // blast adjusted 8, half is 4
  const dmg = plan(5);
  t.eq('Power at half the adjusted rating damages by 1, no hole', [dmg.effect.result, dmg.newRating, dmg.holes, dmg.split], ['damage', 3, 0, null]);
  const breach = plan(20);   // adjusted 8, increments of 2: (20-8)/2 = 6
  t.eq('Power far over: one 1/2 m hole and one rating point per increment', [breach.effect.result, breach.holes, breach.newRating], ['breach', 3, 0]);
  t.is('…as a hole 1.5 m wide at 100 px/m', breach.widthPx, 300);
  t.eq('APDS reads the table at half the rating', W.plan({ power: 5, rating: 7, attack: 'ranged', ammoType: 'apds' }).effect.effectiveBR, 6);   // 3 × 2
  t.eq('explosive reads the table at half rating, doubled for a ranged attack', W.plan({ power: 8, rating: 8, attack: 'ranged', ammoType: 'explosive' }).effect.effectiveBR, 8);
  t.is('a regular door that drops to half its rating breaks open', W.plan({ power: 5, rating: 4, door: 'regular', attack: 'blast', originalRating: 6 }).opens, true);
  t.is('a security door does not until 0', W.plan({ power: 5, rating: 4, door: 'security', attack: 'blast', originalRating: 8 }).opens, false);

  /* ── Splitting the segment ─────────────────────────────────────────────────── */
  const mid = W.split(seg, { x: 500, y: 40 }, 100);
  t.eq('a hole in the middle splits the wall in two with a gap', [mid.kind, mid.pieces], ['split', [[0, 0, 450, 0], [550, 0, 1000, 0]]]);
  const endHit = W.split(seg, { x: 20, y: 0 }, 100);
  t.eq('a hole near an end is clamped: one stub remains', [endHit.kind, endHit.pieces], ['trimmed', [[100, 0, 1000, 0]]]);
  const farEnd = W.split(seg, { x: 990, y: 0 }, 100);
  t.eq('…at the other end too', farEnd.pieces, [[0, 0, 900, 0]]);
  const whole = W.split([0, 0, 40, 0], { x: 20, y: 0 }, 50);
  t.eq('a wall shorter than the hole opens whole', [whole.kind, whole.pieces], ['whole', []]);
  t.eq('a wall exactly the hole width opens whole', W.split([0, 0, 50, 0], { x: 10, y: 0 }, 50).kind, 'whole');
  const diag = W.split([0, 0, 300, 400], { x: 150, y: 200 }, 100);   // length 500; gap 200..300 along it
  t.eq('a slanted wall is split along its own line', diag.pieces.map(p => p.map(n => Math.round(n))), [[0, 0, 120, 160], [180, 240, 300, 400]]);
  t.is('hole width scales with the grid', W.holeWidthPx(1.5, 50), 75);

  /* ── Finding the wall, restoring it ────────────────────────────────────────── */
  const segs = [{ c: [0, 0, 100, 0] }, { c: [0, 50, 100, 50] }];
  t.is('the nearest segment to the impact is the wall', W.nearest({ x: 40, y: 45 }, segs).index, 1);
  t.is('nothing within reach: no wall', W.nearest({ x: 40, y: 500 }, segs, 20), null);
  const orig = { c: seg, flags: { [NS]: { [FLAGS.rating]: 4 } } };
  const f1 = W.pieceFlags({ [FLAGS.rating]: 4 }, 3, orig, 'g1');
  t.eq('a piece carries the lowered rating, the original and the group', [f1[FLAGS.rating], f1[FLAGS.original] === orig, f1[FLAGS.group]], [3, true, 'g1']);
  const f2 = W.pieceFlags(f1, 1, { other: true }, 'g2');
  t.eq('a second blast keeps the FIRST original and group', [f2[FLAGS.original] === orig, f2[FLAGS.group]], [true, 'g1']);
  const rs = W.restore([{ id: 'a', flags: f1 }, { id: 'b', flags: f1 }, { id: 'c', flags: {} }], 'g1');
  t.eq('restoring removes every piece and recreates the original', [rs.remove, rs.create === orig], [['a', 'b'], true]);
  t.is('an unknown group has nothing to restore', W.restore([{ id: 'a', flags: {} }], 'zz'), null);

  /* ── Source-level: the Foundry side ────────────────────────────────────────── */
  const mod = read('scripts/SR3EWallBarrier.js');
  const sr3e = read('scripts/sr3e.js');
  const actor = read('scripts/documents/SR3EActor.js');
  const css = read('styles/sr3e.css');
  t.ok('the wall config gets the fields through its render hook', /Hooks\.on\('renderWallConfig'/.test(mod) && /flags\.\$\{NS\}\.\$\{k\}|name = k => `flags\.\$\{NS\}\.\$\{k\}`/.test(mod));
  t.ok('the hook is registered at init', /SR3EWallBarrier\.register\(\)/.test(sr3e));
  t.ok('the module reads no jQuery', !/\$\(|jQuery|\.val\(|(?<!Hooks)\.on\(/.test(mod));
  t.ok('the bulk tool is a GM-only button', /mk\('sr3e-wallbarrier-btn'[^\n]*true\)/.test(sr3e));
  t.ok('apply and restore are GM-gated and one-shot guarded', /\.sr-wall-apply-btn[\s\S]{0,900}_denyBtn\(btn, why\)[\s\S]{0,200}_checkBtn\(btn, mid, key, i\)[\s\S]{0,300}_claimBtn\(btn, mid, key, i\)/.test(sr3e));
  t.ok('both new buttons carry the shared chat-button style', /\.sr-wall-apply-btn,/.test(css) && /\.sr-wall-restore-btn,/.test(css) && /\.sr-wall-apply-btn:hover/.test(css));
  t.ok('the offer writes nothing — only apply() writes the wall', !/\.update\(|createEmbedded|deleteEmbedded/.test(mod.slice(mod.indexOf('static offerHtml'), mod.indexOf('static async apply'))));
  t.ok('the hole SPLITS the segment, recording the original (never deletes the wall whole)', /WallBarrier\.pieceFlags/.test(mod) && !/doc\.delete\(/.test(mod));
  t.ok('the blast card reads the wall it hit and carries it to the wall-fell dialog', /SR3EWallBarrier\.hitBetween\(/.test(actor) && /wallRating: wallHit/.test(actor) && /payload\.wallRating/.test(actor));
  t.ok('the wall-fell dialog still lets the GM type the rating', /id="sr-wall-br"[^>]*value="\$\{known \? payload\.wallRating/.test(actor));
  t.ok('the Barrier Damage card offers the wall button', /SR3EWallBarrier\.offerHtml\(/.test(actor) && /wall: selWall/.test(sr3e));
  t.ok('a Demolitions charge carries the wall through barrierContext', /barrierContext: \{[^}]*wall: selWall/.test(sr3e.replace(/\n/g, ' ')) && /wall: state\.barrierContext\.wall/.test(actor));
  const tool = readSource('scripts/sr3e.js');
  t.ok('a selected door wall fills in its door kind and its undamaged rating (SR3 p.125)', tool.includes("${doorOpts.replace(`value=\"${selRead?.door ?? ''}\"`") && tool.includes("getFlag('The2ndChumming3e', WALL_FLAGS.base) ?? selRead?.rating"));
  t.ok('ranged shots read the ammunition rules', /WallBarrier\.ammo\(res\.ammo, res\.br\)/.test(sr3e) && /WallBarrier\.firingThrough/.test(sr3e));
}
