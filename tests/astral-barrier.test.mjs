/**
 * Circles and lodges as astral barriers · SR3 p.166-167, p.174; MitS p.83. TODO 433.
 */
import { readSource } from './helpers/source.mjs';
import { AstralBarrier as A, outcomeText } from '../scripts/data/astral-barrier.mjs';
import { ActorRef } from '../scripts/data/actor-ref.mjs';

export const name = 'astral-barrier';

const read = readSource;
const circle = (o = {}) => ({ kind: 'circle', rating: 4, x: 0, y: 0, width: 400, height: 400, plane: 'mundane', ...o });
const lodge = (o = {}) => ({ kind: 'lodge', rating: 3, x: 0, y: 0, width: 300, height: 300, plane: 'mundane', ...o });
const IN = { x: 200, y: 200 }, OUT = { x: 700, y: 200 }, FAR = { x: 700, y: 700 };

export async function run(t) {
  /* ── Who is astrally active ────────────────────────────────────────────────── */
  t.ok('projecting is astral', A.isAstralToken({ astralMode: 'astral' }));
  t.ok('perceiving is astral', A.isAstralToken({ astralMode: 'dual' }));
  t.ok('the dual-natured flag is astral', A.isAstralToken({ dualNatured: true }));
  t.ok('the astral status is astral', A.isAstralToken({ statuses: ['sr3e-astral'] }));
  t.ok('the dual status is astral', A.isAstralToken({ statuses: new Set(['sr3e-dual']) }));
  t.ok('a mundane token is not', !A.isAstralToken({ astralMode: '', statuses: ['prone'] }));
  t.ok('physical mode is not astral', !A.isAstralToken({ astralMode: 'physical' }));
  t.ok('only a projecting form is "projecting"', A.isProjecting({ astralMode: 'astral' }) && !A.isProjecting({ astralMode: 'dual' }));

  /* ── Part 1: astral-only visibility ────────────────────────────────────────── */
  t.ok('the astral tile is hidden from a mundane player', !A.visibleTo({ plane: 'astral' }, { isGM: false, astralViewer: false }));
  t.ok('the astral tile shows to the GM', A.visibleTo({ plane: 'astral' }, { isGM: true }));
  t.ok('the astral tile shows to an astral viewer', A.visibleTo({ plane: 'astral' }, { astralViewer: true }));
  t.ok('the mundane tile shows to everyone', A.visibleTo({ plane: 'mundane' }, {}));
  t.ok('a viewer controlling one astral token is astral', A.viewerIsAstral([{ astralMode: '' }, { astralMode: 'dual' }]));
  t.ok('a viewer with no astral token is not', !A.viewerIsAstral([{ astralMode: '' }]) && !A.viewerIsAstral([]));

  /* ── What is a barrier ─────────────────────────────────────────────────────── */
  t.ok('an intact lodge is a barrier', A.isBarrier(lodge()));
  t.ok('a circle in use is a barrier', A.isBarrier(circle()));
  t.ok('a circle not in use is not (p.174)', !A.isBarrier(circle({ active: false })));
  t.ok('a lodge is a barrier whatever `active` says', A.isBarrier(lodge({ active: false })));
  t.ok('a broken circle is no barrier (p.167)', !A.isBarrier(circle({ broken: true })));
  t.ok('a broken lodge is no barrier', !A.isBarrier(lodge({ broken: true })));
  t.ok('nothing is not a barrier', !A.isBarrier(null));
  t.is('the Force is the rating', A.force(circle({ rating: 5 })), 5);

  /* ── The maker and who they let through ────────────────────────────────────── */
  t.ok('the maker passes', A.lets(circle({ makerRef: 'a1' }), 'a1'));
  t.ok('someone else does not', !A.lets(circle({ makerRef: 'a1' }), 'b2'));
  t.ok('whoever the maker let through passes', A.lets(circle({ makerRef: 'a1', allowed: ['b2'] }), 'b2'));
  t.ok('a token actor is not its sidebar actor', !A.lets(circle({ makerRef: 'Scene.s.Token.t.Actor.a1' }), 'a1', ActorRef.same));

  /* ── Crossing the outline ──────────────────────────────────────────────────── */
  t.ok('walking into a circle crosses', A.crosses(circle(), OUT, IN));
  t.ok('walking out crosses', A.crosses(circle(), IN, OUT));
  t.ok('walking straight through crosses', A.crosses(circle(), { x: -300, y: 200 }, { x: 700, y: 200 }));
  t.ok('moving about inside never crosses', !A.crosses(circle(), { x: 150, y: 200 }, { x: 250, y: 220 }));
  t.ok('moving well clear never crosses', !A.crosses(circle(), OUT, FAR));
  t.ok('a circle is round — the corner of its square is outside', !A.crosses(circle(), { x: -50, y: 20 }, { x: 60, y: 20 }));
  t.ok('a lodge is its whole square — the corner is inside it', A.crosses({ ...lodge(), width: 400, height: 400 }, { x: -50, y: 20 }, { x: 60, y: 20 }));
  t.ok('into a lodge crosses', A.crosses(lodge(), OUT, { x: 150, y: 150 }));
  t.ok('inside a lodge never crosses', !A.crosses(lodge(), { x: 50, y: 50 }, { x: 250, y: 250 }));

  /* ── What a move crosses ───────────────────────────────────────────────────── */
  const path = [OUT, IN];
  t.is('an astral token entering an intact circle meets it', A.barriersCrossed([circle()], path, { astral: true, ref: 'x' }).length, 1);
  t.is('a mundane token never meets one', A.barriersCrossed([circle()], path, { astral: false, ref: 'x' }).length, 0);
  t.is('the maker never does', A.barriersCrossed([circle({ makerRef: 'x' })], path, { astral: true, ref: 'x' }).length, 0);
  t.is('a broken circle is not met', A.barriersCrossed([circle({ broken: true })], path, { astral: true, ref: 'x' }).length, 0);
  t.is('a circle not in use is not met', A.barriersCrossed([circle({ active: false })], path, { astral: true, ref: 'x' }).length, 0);
  t.is('a move that misses it meets nothing', A.barriersCrossed([circle()], [OUT, FAR], { astral: true }).length, 0);
  t.is('a one-point path meets nothing', A.barriersCrossed([circle()], [IN], { astral: true }).length, 0);
  t.is('the mundane and astral tiles of one circle are one barrier', A.barriersCrossed([circle(), circle({ plane: 'astral' })], path, { astral: true }).length, 1);
  t.is('broken on either tile breaks the place', A.barriersCrossed([circle(), circle({ plane: 'astral', broken: true })], path, { astral: true }).length, 0);
  t.is('two places are two barriers', A.barriersCrossed([circle(), lodge({ x: 400, y: 0 })], [{ x: -100, y: 200 }, { x: 600, y: 100 }], { astral: true }).length, 2);
  t.is('the fold keeps the highest rating', A.foldPlaces([circle({ rating: 2 }), circle({ rating: 6, plane: 'astral' })])[0].rating, 6);

  /* ── The pressing-through test (MitS p.83) ─────────────────────────────────── */
  t.is('half the Force in successes passes', A.pressThrough(3, 6), 'through');
  t.is('fewer than half, but some, is forced', A.pressThrough(2, 6), 'forced');
  t.is('no successes is disrupted', A.pressThrough(0, 6), 'disrupted');
  t.is('half rounds DOWN (Force 5 needs 2)', A.pressThrough(2, 5), 'through');
  t.is('Force 5 with one is forced', A.pressThrough(1, 5), 'forced');
  for (const [, fn] of readSource('scripts/SR3EMagicPlaces.js').matchAll(/\bAB\.(\w+)/g)) t.is(`the canvas code's AB.${fn} is on the rules object`, typeof A[fn], 'function');
  const said = outcomeText('forced', { barrierForce: 4 });
  t.ok('a forced perceiver may drop perception or project; only a being that can do neither resists (Force x 2)D', /drop astral perception, or to project if it can/.test(said) && /neither.*8D Stun/.test(said));
  t.is('a Force 1 barrier still needs a success', A.pressThrough(0, 1), 'disrupted');
  t.is('more than enough passes', A.pressThrough(9, 6), 'through');

  /* ── The optional blocking mode ────────────────────────────────────────────── */
  t.ok('off by default: nothing is blocked', !A.blocks({ setting: false, isGM: false, astral: true, crossed: 1 }));
  t.ok('on: a player\'s astral token is stopped', A.blocks({ setting: true, isGM: false, astral: true, crossed: 1 }));
  t.ok('on: the GM is never stopped', !A.blocks({ setting: true, isGM: true, astral: true, crossed: 1 }));
  t.ok('on: a mundane token is never stopped', !A.blocks({ setting: true, isGM: false, astral: false, crossed: 1 }));
  t.ok('on: a move that crosses nothing is not stopped', !A.blocks({ setting: true, isGM: false, astral: true, crossed: 0 }));

  /* ── Source-level: the Foundry glue ────────────────────────────────────────── */
  const mp = read('scripts/SR3EMagicPlaces.js'), sen = read('scripts/SR3ESenses.js'), act = read('scripts/documents/SR3EActor.js');
  t.ok('the blocking setting defaults off', /BLOCK_SETTING, \{[^}]*?default: false/.test(mp));
  t.ok('visibility is set on the mesh locally, never written to the tile', /mesh\.visible = !!tile\.visible && v\.show/.test(mp) && !/\.update\(/.test(mp.split('refreshTile(tile) {')[1]?.split('refreshAll')[0] ?? '.update('));
  t.ok('it refreshes on tile draw, control and astral-state changes', ['refreshTile', 'controlToken', 'canvasReady', 'sightRefresh', 'createActiveEffect', 'deleteActiveEffect'].every(h => mp.includes(`Hooks.on('${h}'`)) && /system\.astralMode/.test(mp));
  t.ok('the Senses tile aura defers to it, so the two never fight', /tileVisibility\(tile\)/.test(sen));
  t.ok('the move offer is a DialogV2.wait with a render option', /DialogV2\.wait\(\{\s*window: \{ title: `\$\{doc\.name\} — an astral barrier`[\s\S]*?render:/.test(mp));
  t.ok('only the mover\'s client is asked', /user\?\.id !== game\.user\.id/.test(mp));
  t.ok('the GM is never blocked', /game\.user\.isGM\) return;/.test(mp));
  t.ok('the follow-up is registered', /astralBarrier:\s+\['SR3EMagicPlaces', '_barrierOutcome'\]/.test(act));
  t.ok('the outcome names the maker is aware (p.83) and applies nothing', /nothing is applied/.test(mp));
  t.ok('registered once from sr3e.js', /SR3EMagicPlaces\.register\(\)/.test(read('scripts/sr3e.js')));
}
