/**
 * Token nudge — the knockdown "driven back" move · TODO 313 · SR3 p.124.
 * The geometry is pure; the source-level checks pin what the Foundry side must never do.
 */
import { readFileSync } from 'node:fs';
import { readSource } from './helpers/source.mjs';
const { TokenNudge } = await import('../scripts/data/token-nudge.mjs');
const { SR3ETokenNudge } = await import('../scripts/SR3ETokenNudge.js');

export const name = 'token-nudge';

const read = p => readSource(p);
const close = (a, b) => Math.abs(a - b) < 1e-9;

export async function run(t) {
  /* ── Compass: canvas +y is south ─────────────────────────────────────────────── */
  t.eq('north is up the screen (dy −1)', TokenNudge.compassVector('N'), { dx: 0, dy: -1 });
  t.eq('east is +x', TokenNudge.compassVector('E'), { dx: 1, dy: 0 });
  t.eq('south is +y', TokenNudge.compassVector('S'), { dx: 0, dy: 1 });
  t.is('eight directions', Object.keys(TokenNudge.COMPASS).length, 8);
  const ne = TokenNudge.compassVector('NE');
  t.ok('a diagonal is a unit vector', close(Math.hypot(ne.dx, ne.dy), 1) && ne.dx > 0 && ne.dy < 0);
  t.is('an unknown key has no vector', TokenNudge.compassVector('up'), null);

  /* ── Away from the attacker ─────────────────────────────────────────────────── */
  const away = TokenNudge.awayVector({ x: 100, y: 100 }, { x: 300, y: 100 });
  t.eq('target east of the attacker → pushed east', away, { dx: 1, dy: 0 });
  const awayN = TokenNudge.awayVector({ x: 100, y: 300 }, { x: 100, y: 100 });
  t.eq('target north of the attacker → pushed north', awayN, { dx: 0, dy: -1 });
  const awayD = TokenNudge.awayVector({ x: 0, y: 0 }, { x: 30, y: 40 });
  t.ok('an angled push is normalised', close(awayD.dx, 0.6) && close(awayD.dy, 0.8));
  t.is('the same spot has no direction', TokenNudge.awayVector({ x: 5, y: 5 }, { x: 5, y: 5 }), null);
  t.is('no attacker, no direction', TokenNudge.awayVector(null, { x: 5, y: 5 }), null);
  t.eq('vectorFor("away") uses both centres',
    TokenNudge.vectorFor('away', { attacker: { x: 0, y: 0 }, target: { x: -10, y: 0 } }), { dx: -1, dy: 0 });
  t.eq('vectorFor a compass key ignores the tokens', TokenNudge.vectorFor('W', {}), { dx: -1, dy: 0 });

  /* ── Metres → pixels ────────────────────────────────────────────────────────── */
  t.is('1 m on a 2 m / 100 px grid is 50 px', TokenNudge.pixels(1, 2, 100), 50);
  t.is('1 m on a 1 m / 100 px grid is 100 px', TokenNudge.pixels(1, 1, 100), 100);
  t.is('no distance → 0', TokenNudge.pixels(0, 1, 100), 0);
  t.is('a bad grid → 0', TokenNudge.pixels(1, 0, 100), 0);

  /* ── Snapping ───────────────────────────────────────────────────────────────── */
  t.eq('an orthogonal push is unchanged', TokenNudge.snapDelta(100, 0, 100), { dx: 100, dy: 0 });
  t.eq('a diagonal 0.707-square push lands on one diagonal square', TokenNudge.snapDelta(70.7, -70.7, 100), { dx: 100, dy: -100 });
  t.eq('a push that would snap to nothing keeps its raw offset', TokenNudge.snapDelta(20, 10, 100), { dx: 20, dy: 10 });
  t.eq('a gridless scene is not snapped', TokenNudge.snapDelta(13, 7, 0), { dx: 13, dy: 7 });

  /* ── Destination ────────────────────────────────────────────────────────────── */
  const grid = { gridDistance: 1, gridSize: 100 };
  t.eq('1 m east of (200,300) is (300,300)', TokenNudge.destination({ x: 200, y: 300 }, { dx: 1, dy: 0 }, 1, grid), { x: 300, y: 300 });
  t.eq('1 m north', TokenNudge.destination({ x: 200, y: 300 }, { dx: 0, dy: -1 }, 1, grid), { x: 200, y: 200 });
  t.eq('2 m on a 1 m grid goes two squares', TokenNudge.destination({ x: 0, y: 0 }, { dx: 0, dy: 1 }, 2, grid), { x: 0, y: 200 });
  t.is('no vector → no move', TokenNudge.destination({ x: 0, y: 0 }, null, 1, grid), null);
  t.is('zero distance → no move', TokenNudge.destination({ x: 0, y: 0 }, { dx: 1, dy: 0 }, 0, grid), null);
  const dest = TokenNudge.destination({ x: 0, y: 0 }, { dx: 1, dy: 0 }, 1, grid);
  t.eq('the result is x and y only — never a rotation', Object.keys(dest).sort(), ['x', 'y']);

  /* ── Source-level: the Foundry side ─────────────────────────────────────────── */
  const strip = s => s.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  const nudge = read('scripts/SR3ETokenNudge.js');
  t.ok('the nudge never writes rotation', !/rotation/.test(strip(nudge)));
  t.ok('the move updates x/y only', /\{\s*x:\s*dest\.x,\s*y:\s*dest\.y\s*\}/.test(nudge));
  t.ok('a move the user cannot make goes through sr3e.token.nudge', /asGM\('sr3e\.token\.nudge'/.test(nudge));
  const q = read('scripts/SR3EQuery.js');
  t.ok('the GM verb is registered and GM-asserted',
    /CONFIG\.queries\['sr3e\.token\.nudge'\][\s\S]{0,400}assertActiveGM/.test(q));
  const hooks = read('scripts/sr3e.js');
  t.ok('the push-back button is permission-gated with _mine and the one-shot guard',
    /\.sr-pushback-btn[\s\S]{0,400}_checkBtn\(btn, mid, 'pushback', i\)[\s\S]{0,400}_mine\(/.test(hooks)
    && /_claimBtn\(btn, mid, 'pushback', i\)/.test(hooks));
  const actor = read('scripts/documents/SR3EActor.js');
  t.ok('the staggered knockdown card offers the button', /sr-pushback-btn/.test(actor));
  t.ok('the Token HUD gets a Step 1 m control', /sr3e-nudge-hud/.test(hooks));

  /* ── The ↩ button after its dialog (cancel once left it disabled, found live 2026-12-04) ── */
  const cancelled = { disabled: true, textContent: '↩ Move X back 1 m' };
  t.is('a cancel releases the claim', SR3ETokenNudge.settleButton(cancelled, null), true);
  t.is('…and the button is usable again', cancelled.disabled, false);
  const moved = { disabled: true, textContent: '↩ Move X back 1 m' };
  t.is('a move keeps the claim', SR3ETokenNudge.settleButton(moved, { x: 1, y: 2 }), false);
  t.ok('…and the button is spent', moved.disabled && moved.textContent === '↩ Moved');
  t.ok('the push-back handler settles through settleButton', /SR3ETokenNudge\.settleButton\(btn, moved\)/.test(hooks));

  /* ── Walls: the push stops at one and warns (TODO 313) ──────────────────────── */
  const wallAt50 = [{ c: [150, -500, 150, 500] }];     // a vertical wall at x = 150
  t.ok('a wall across the path is hit', TokenNudge.wallHit({ x: 100, y: 0 }, { x: 200, y: 0 }, wallAt50) === 0.5);
  t.is('no wall, no hit', TokenNudge.wallHit({ x: 100, y: 0 }, { x: 200, y: 0 }, []), null);
  t.is('a wall behind the token is not hit', TokenNudge.wallHit({ x: 200, y: 0 }, { x: 300, y: 0 }, wallAt50), null);
  t.is('a wall beside the path is not hit', TokenNudge.wallHit({ x: 100, y: 0 }, { x: 200, y: 0 }, [{ c: [150, 10, 150, 500] }]), null);
  t.is('a wall parallel to the path is ignored', TokenNudge.wallHit({ x: 100, y: 0 }, { x: 200, y: 0 }, [{ c: [0, 5, 500, 5] }]), null);
  const clear = TokenNudge.stopAtWall({ x: 100, y: 0 }, { x: 200, y: 0 }, []);
  t.ok('no wall: the full move, not blocked', clear.x === 200 && !clear.blocked && clear.moved);
  const stopped = TokenNudge.stopAtWall({ x: 100, y: 0 }, { x: 200, y: 0 }, wallAt50);
  t.ok('a wall: stops short of it and says blocked', stopped.blocked && stopped.x < 150 && stopped.x >= 100);
  const gridStop = TokenNudge.stopAtWall({ x: 100, y: 0 }, { x: 300, y: 0 }, [{ c: [250, -500, 250, 500] }], { gridSize: 100 });
  t.ok('on a grid it stops on a whole square short of the wall', gridStop.x === 200 && gridStop.blocked && gridStop.moved);
  const pinned = TokenNudge.stopAtWall({ x: 100, y: 0 }, { x: 200, y: 0 }, [{ c: [101, -500, 101, 500] }], { gridSize: 100 });
  t.ok('a wall right there: blocked and not moved', pinned.blocked && !pinned.moved && pinned.x === 100);
  /* ── A blocked push offers +2 TN, can't step back (SR3 p.124; maintainer 2026-12-20) ─────────── */
  t.eq('the flag gives +2 while set and nothing otherwise', [TokenNudge.corneredMod(true), TokenNudge.corneredMod(undefined), TokenNudge.corneredMod(false)], [2, 0, 0]);
  t.eq('the flag ends when the token moves (x or y changes), not on an unrelated update', [TokenNudge.movesAway({ x: 5 }), TokenNudge.movesAway({ y: 0 }), TokenNudge.movesAway({ name: 'x' }), TokenNudge.movesAway(null)], [true, true, false, false]);
  t.ok('a push that stops at a wall offers the click (the warning stays; nothing is applied)', /offerCornered\(doc, at\)/.test(nudge) && /sr-cornered-btn/.test(nudge) && /Nothing changes until it is pressed/.test(nudge));
  t.ok('the click sets the flag only while the token still stands where the push left it', /applyCornered/.test(nudge) && /setFlag\(NS, TokenNudge\.CORNERED_FLAG, true\)/.test(nudge) && /pl\.at/.test(nudge));
  t.ok('the button is permission-gated (owner or GM) and one-shot guarded', /sr-cornered-btn'\)\.forEach[\s\S]{0,260}?_mine\(JSON\.parse[\s\S]{0,200}?addEventListener[\s\S]*?_claimBtn\(btn, mid, 'cornered', i\)/.test(hooks));
  t.ok('the token\'s next move clears the flag, and rollPool adds the +2 to its tests', /Hooks\.on\('updateToken'[\s\S]*?unsetFlag\('The2ndChumming3e', TokenNudge\.CORNERED_FLAG\)/.test(hooks) && /TokenNudge\.corneredMod\(this\.getFlag/.test(actor));
  t.ok('the Foundry side warns and skips open doors', /stops at a wall/.test(nudge) && /WALL_DOOR_STATES/.test(nudge) && /clipToWalls/.test(nudge));
}
