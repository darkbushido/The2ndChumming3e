/**
 * Circle and lodge tiles · SR3 pp.166-167, p.172, p.186. TODO 311.
 */
import fs from 'node:fs';
import * as P from '../scripts/data/magic-places.mjs';
import { MagicPlaces as M } from '../scripts/data/magic-places.mjs';
import { readSource } from './helpers/source.mjs';
import { circleSvg, DESIGN_KEYS } from '../scripts/data/magic-circle-art.mjs';
import { Conjuring } from '../scripts/data/conjuring-extras.mjs';

export const name = 'magic-places';

const read = rel => fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const circle = (o = {}) => ({ kind: 'circle', rating: 4, element: 'fire', metres: 4, width: 400, height: 400, x: 0, y: 0, plane: 'mundane', ...o });

export async function run(t) {
  /* ── Which design ──────────────────────────────────────────────────────────── */
  t.is('a fire summoning gets the fire circle', M.designFor({ kind: 'circle', element: 'fire' }), 'fire');
  t.is('a circle for no element is the meander', M.designFor({ kind: 'circle', element: '' }), 'meander');
  t.is('an unknown element is the meander', M.designFor({ kind: 'circle', element: 'metal' }), 'meander');
  t.is('a lodge is the lodge ring whatever its element', M.designFor({ kind: 'lodge', element: 'fire' }), 'lodge');
  t.is('a shaman works from a lodge', M.kindForTradition('Shamanic'), 'lodge');
  t.is('a mage works from a circle', M.kindForTradition('Hermetic'), 'circle');
  t.is('a blank tradition is a circle', M.kindForTradition(''), 'circle');

  /* ── Size (p.166-167) ───────────────────────────────────────────────────────── */
  t.is('a rating 4 circle is 4 m across', M.sizeMeters({ kind: 'circle', rating: 4 }), 4);
  t.is('a typed larger size stands', M.sizeMeters({ kind: 'circle', rating: 4, size: 6 }), 6);
  t.is('a typed smaller size is not honoured below the rating', M.sizeMeters({ kind: 'circle', rating: 4, size: 2 }), 4);
  t.is('a lodge is never under 3 m', M.sizeMeters({ kind: 'lodge', rating: 6 }), 3);
  t.is('metres become pixels on the grid', P.tilePixels(4, 100, 1), 400);
  t.is('two-metre squares', P.tilePixels(4, 100, 2), 200);

  /* ── The tile ───────────────────────────────────────────────────────────────── */
  const td = M.tileData({ kind: 'circle', rating: 4, element: 'fire', material: 'brass', makerRef: 'Actor.x' }, 'mundane', { center: { x: 1000, y: 800 }, gridSize: 100, gridDistance: 1, worldTime: 77 });
  t.is('the tile is centred on the token', `${td.x},${td.y},${td.width}`, '800,600,400');
  t.is('the material is the tint', td.texture.tint, '#c8a040');
  t.ok('the mundane tile uses the mundane art', td.texture.src.endsWith('/fire-mundane.svg'));
  const ta = M.tileData({ kind: 'circle', rating: 4, element: 'fire' }, 'astral', { center: { x: 1000, y: 800 } });
  t.ok('the astral tile uses the glow art, untinted', ta.texture.src.endsWith('/fire-astral.svg') && ta.texture.tint === '#ffffff');
  t.ok('the astral tile sits over the mundane one', ta.sort > td.sort);
  const f = td.flags.The2ndChumming3e.magicPlace;
  t.is('the flag records kind, rating and time', `${f.kind}|${f.rating}|${f.placedAt}|${f.makerRef}`, 'circle|4|77|Actor.x');
  t.is('a permanent circle defaults to stone, a temporary one to chalk', `${P.defaultMaterial(true)}/${P.defaultMaterial(false)}`, 'stone/chalk');
  t.is('an unknown material falls back', M.tileData({ kind: 'circle', rating: 1, material: 'gold' }, 'mundane', { center: {} }).flags.The2ndChumming3e.magicPlace.material, 'chalk');
  t.is('the art path names the design and plane', P.artPath('lodge', 'astral').split('/').pop(), 'lodge-astral.svg');
  t.is('an unknown design draws the meander', P.artPath('nope', 'mundane').split('/').pop(), 'meander-mundane.svg');

  /* ── Reading a tile back, and who is inside ─────────────────────────────────── */
  const back = M.placeOfTile({ id: 't1', x: 800, y: 600, width: 400, height: 400, flags: td.flags });
  t.is('a tile reads back as a place', `${back.kind}|${back.rating}|${back.id}|${back.width}`, 'circle|4|t1|400');
  t.is('a foreign tile is not a place', M.placeOfTile({ flags: {} }), null);
  t.is('a bad kind is not a place', M.placeOfTile({ flags: { The2ndChumming3e: { magicPlace: { kind: 'tower' } } } }), null);
  const c = circle({ x: 800, y: 600 });
  t.ok('the centre is inside', M.inside(c, { x: 1000, y: 800 }));
  t.ok('a circle is round: a corner of its square is outside', !M.inside(c, { x: 805, y: 605 }));
  t.ok('the circle edge is inside', M.inside(c, { x: 1199, y: 800 }));
  t.ok('past the edge is outside', !M.inside(c, { x: 1201, y: 800 }));
  const lodge = circle({ kind: 'lodge', x: 800, y: 600, width: 300, height: 300 });
  t.ok('a lodge is its whole square, corner included', M.inside(lodge, { x: 805, y: 605 }));
  t.ok('outside the lodge square', !M.inside(lodge, { x: 1200, y: 800 }));
  t.ok('no place, no point', !M.inside(null, { x: 0, y: 0 }) && !M.inside(c, null));
  t.is('occupants are the points inside', M.occupants(c, [{ name: 'A', x: 1000, y: 800 }, { name: 'B', x: 0, y: 0 }]).map(p => p.name).join(), 'A');
  const both = [circle({ x: 800, y: 600, plane: 'astral' }), circle({ x: 800, y: 600, plane: 'mundane' }), circle({ x: 5000, y: 5000 })];
  t.is('the two planes of one place count once', M.standingIn(both, { x: 1000, y: 800 }).length, 1);
  t.is('the one that is read is the mundane tile', M.standingIn(both, { x: 1000, y: 800 })[0].plane, 'mundane');
  t.is('the best of a kind is the higher rating', M.best([circle({ rating: 3 }), circle({ rating: 6 })], 'circle').rating, 6);
  t.is('best honours the kind', M.best([circle({ rating: 3 })], 'lodge'), null);

  /* ── The drawing follows the element picked in the window; a place's two tiles are one ── */
  t.is('a fire circle is drawn as one', M.tileData({ kind: 'circle', rating: 4, element: 'fire' }, 'mundane', {}).texture.src.split('/').pop(), 'fire-mundane.svg');
  t.ok('the window sends no design of its own, fixed before the element was picked', !/\bdesign:/.test(readSource('scripts/SR3EMagicPlaces.js')));
  const at = (kind, x) => ({ kind, x, y: 0, width: 400, height: 400 });
  t.ok('the same kind on the same spot is one place', M.samePlace(at('circle', 100), at('circle', 100)));
  t.ok('…elsewhere, or the other kind, is not', !M.samePlace(at('circle', 100), at('circle', 200)) && !M.samePlace(at('circle', 100), at('lodge', 100)) && !M.samePlace(null, at('lodge', 1)));
  t.ok('Break and Not in use change both tiles of the place', /rows\(\)\.filter\(r => P\.samePlace\(r\.p, here\)\)/.test(readSource('scripts/SR3EMagicPlaces.js')));

  /* ── A drawn circle counts in the summoning check ────────────────────────────── */
  const owned = [{ name: 'Hermetic Library (Conjuring)', rating: 5 }, M.asOwned(circle({ rating: 5, element: 'fire' }))];
  t.ok('a drawn fire circle of rating 5 satisfies a Force 5 fire summoning', Conjuring.preparation(owned, 'fire', 5).ok);
  t.ok('…but not a water one', !Conjuring.preparation(owned, 'water', 5).ok);
  t.is('a lodge reads as a lodge item', M.asOwned(circle({ kind: 'lodge', totem: 'Wolf' })).name, 'Shamanic Lodge (Wolf)');

  /* ── Warnings: said, never refused (p.166-167) ───────────────────────────────── */
  t.is('a fitting circle has nothing to say', M.warnings(circle(), { force: 4, element: 'fire' }).length, 0);
  t.ok('a rating below the Force is said', M.warnings(circle({ rating: 3 }), { force: 4, element: 'fire' }).some(w => /rating 3/.test(w)));
  t.ok('the wrong element is said', M.warnings(circle(), { force: 4, element: 'water' }).some(w => /cannot call water/.test(w)));
  t.ok('a circle narrower than its rating is said', M.warnings(circle({ metres: 3 }), { force: 4, element: 'fire' }).some(w => /4 m/.test(w)));
  t.is('a circle for no element serves any', M.warnings(circle({ element: '' }), { force: 4, element: 'water' }).length, 0);
  t.ok('another totem is said', M.warnings({ kind: 'lodge', rating: 4, totem: 'Wolf', metres: 3 }, { force: 4, totem: 'Raven' }).some(w => /Wolf/.test(w)));
  t.is('the lodge’s own totem is fine', M.warnings({ kind: 'lodge', rating: 4, totem: 'Wolf', metres: 3 }, { force: 4, totem: 'wolf' }).length, 0);
  t.ok('a lodge under 3 m is said', M.warnings({ kind: 'lodge', rating: 4, totem: '', metres: 2 }, { force: 1 }).some(w => /3 × 3/.test(w)));
  t.ok('a broken pattern is said', M.warnings(circle({ broken: true }), { force: 1 }).some(w => /broken/.test(w)));
  t.is('no place, no warnings', M.warnings(null, { force: 9 }).length, 0);

  /* ── Astral signature (p.172) ───────────────────────────────────────────────── */
  t.ok('a circle always keeps its owner’s signature', M.signature('circle', 4).retained && M.signature('circle', 4).hours === null);
  t.ok('a lodge always keeps its owner’s signature', M.signature('lodge', 4).retained);
  t.is('a signature of an effect lasts its Force in hours', M.signature('summoning', 5).hours, 5);
  t.ok('a retained mark never fades', !M.faded({ hours: null, placedAt: 0 }, 10 ** 9));
  t.ok('a timed mark fades after its hours', M.faded({ hours: 5, placedAt: 0 }, 5 * 3600));
  t.ok('…and not before', !M.faded({ hours: 5, placedAt: 0 }, 5 * 3600 - 1));

  /* ── The art ─────────────────────────────────────────────────────────────────── */
  t.is('six designs', DESIGN_KEYS.length, 6);
  for (const d of DESIGN_KEYS) for (const plane of ['mundane', 'astral']) {
    const svg = circleSvg(d, plane);
    const file = `styles/magic-places/${d}-${plane}.svg`;
    t.ok(`${file} exists and matches the drawing`, fs.existsSync(new URL(`../${file}`, import.meta.url)) && read(file) === svg);
    t.ok(`${d} ${plane} is a closed svg`, svg.startsWith('<svg') && svg.trimEnd().endsWith('</svg>') && (svg.match(/<g[ >]/g) ?? []).length === (svg.match(/<\/g>/g) ?? []).length);
    t.ok(`${d} ${plane} points at a real file`, fs.existsSync(new URL(`../${P.artPath(d, plane).replace('systems/The2ndChumming3e/', '')}`, import.meta.url)));
  }
  t.ok('the astral drawing glows and the mundane one does not', circleSvg('fire', 'astral').includes('feGaussianBlur') && !circleSvg('fire', 'mundane').includes('feGaussianBlur'));
  t.ok('the mundane drawing is white, for the tint', circleSvg('fire', 'mundane').includes('stroke="#ffffff"'));
  t.ok('the files are LF', DESIGN_KEYS.every(d => !read(`styles/magic-places/${d}-astral.svg`).includes('\r')));
  let threw = false; try { circleSvg('nope'); } catch { threw = true; }
  t.ok('an unknown design is an error, not a blank file', threw);

  /* ── Source-level: the wiring only a live client can run ─────────────────────── */
  const query = read('scripts/SR3EQuery.js'), places = read('scripts/SR3EMagicPlaces.js'), summon = read('scripts/documents/SR3ESpiritSummoning.js');
  const ritual = read('scripts/SR3ERitual.js'), conj = read('scripts/SR3EConjuring.js'), main = read('scripts/sr3e.js');
  t.ok('the tile verb is registered', query.includes("CONFIG.queries['sr3e.tile.place']"));
  t.ok('the tile verb is GM-gated and checks the requester owns the actor', /sr3e\.tile\.place[\s\S]{0,700}assertActiveGM[\s\S]{0,700}testUserPermission\(who, 'OWNER'\)/.test(query));
  t.ok('the tile verb takes only magic-place tiles', /sr3e\.tile\.place[\s\S]{0,1400}magicPlace/.test(query));
  t.ok('the player path goes through the GM verb, never Tile.create', places.includes("asGM('sr3e.tile.place'") && !/Tile(\.implementation)?\.create\(/.test(places) && !/createEmbeddedDocuments\('Tile'/.test(places.replace(/\/\*[\s\S]*?\*\//, '')));
  t.ok('registered on game.sr3e', /SR3EMagicPlaces/.test(main.match(/game\.sr3e = \{[^}]*\}/)?.[0] ?? ''));
  t.ok('the summon dialog reads the circle the conjurer stands in', summon.includes('ownedFor(conjurer)') && summon.includes('standingHtml(conjurer'));
  t.ok('a summoning offers the tile', summon.includes('offerAfterSummon(conjurer'));
  t.ok('the ritual reads a drawn lodge or circle', ritual.includes('SR3EMagicPlaces?.placeFor') && ritual.includes('standingHtml(leader'));
  t.ok('the mark-the-site button is the shared conjuring button (one-shot, permission-gated)', places.includes("btn('markSite'") && main.includes("'.sr-conj-btn'") && main.includes("_checkBtn(btn, mid, 'conj'") && main.includes('_mineId(pl.who)'));
  t.ok('markSite is a conjuring action', /async markSite\(pl\)/.test(conj));
  t.ok('the dialogs wire through render, not a hook', places.includes('render: (_e, d)') && !/Hooks\.on\('renderDialogV2'/.test(places));
  t.ok('no jQuery', !/jQuery|(?<!Hooks)\.on\(['"]/.test(places));
  t.ok('a skip is offered', places.includes("label: 'Skip'"));
  t.ok('nothing in the offer refuses', !/ui\.notifications\.error/.test(places));
}
