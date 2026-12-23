/**
 * The walk/run ruler's arithmetic and wiring — TODO 429 (SR3 p.108, p.132).
 * Pure rules are `scripts/data/move-budget.mjs`; the ruler class, tracker row, HUD button and the offers are Foundry
 * code and are checked at source level.
 */
import { MoveBudget } from '../scripts/data/move-budget.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'move-budget';

export async function run(t) {
  /* ── Rates: Quickness x the race's running modifier (p.108); a vehicle's Speed and 1.5 x (p.132) ── */
  const elf = MoveBudget.rates({ quickness: 6, metatype: 'elf' });
  t.is('an elf with Quickness 6 walks 6', elf.walk, 6);
  t.is('…and runs 18 (the book\'s Twitch)', elf.run, 18);
  t.is('a dwarf with Quickness 5 runs x2', MoveBudget.rates({ quickness: 5, metatype: 'dwarf' }).run, 10);
  t.is('a vehicle\'s green is its Speed', MoveBudget.rates({ vehicle: true, speed: 100 }).walk, 100);
  t.is('…its yellow is 1.5 x Speed', MoveBudget.rates({ vehicle: true, speed: 100 }).run, 150);
  t.is('…rounded down', MoveBudget.rates({ vehicle: true, speed: 55 }).run, 82);
  t.ok('a vehicle is flagged', MoveBudget.rates({ vehicle: true, speed: 1 }).vehicle === true);

  /* ── Bands: green within walking, yellow within running, red beyond ── */
  t.is('not moved yet', MoveBudget.band(0, elf), 'none');
  t.is('exactly the walking rate is walking', MoveBudget.band(6, elf), 'walk');
  t.is('one metre past is running', MoveBudget.band(7, elf), 'run');
  t.is('exactly the running rate is running', MoveBudget.band(18, elf), 'run');
  t.is('past the running rate is over', MoveBudget.band(19, elf), 'over');
  t.is('a zero rate makes any move over', MoveBudget.band(1, { walk: 0, run: 0 }), 'over');
  t.is('green below the walking rate', MoveBudget.colour(3, elf), MoveBudget.COLOURS.walk);
  t.is('yellow between the rates', MoveBudget.colour(10, elf), MoveBudget.COLOURS.run);
  t.is('red beyond', MoveBudget.colour(30, elf), MoveBudget.COLOURS.over);
  t.ok('three distinct colours', new Set(Object.values(MoveBudget.COLOURS)).size === 3);

  /* ── The budget is the ROUND's: what moved in earlier activations counts ── */
  t.is('the walking rate left after 4 m', MoveBudget.remaining(4, elf).walk, 2);
  t.is('the running rate left after 4 m', MoveBudget.remaining(4, elf).run, 14);
  t.is('never below zero', MoveBudget.remaining(40, elf).run, 0);
  t.is('two 4 m moves in two passes pass the walking rate together', MoveBudget.band(4 + 4, elf), 'run');

  /* ── The offers — never a block, never automatic ── */
  t.eq('walking past the walking rate offers running', MoveBudget.offer('walk', 9, elf)?.to, 'run');
  t.is('walking within the rate offers nothing', MoveBudget.offer('walk', 6, elf), null);
  t.is('running already offers nothing', MoveBudget.offer('run', 15, elf), null);
  t.is('past the running rate offers nothing (the GM rules)', MoveBudget.offer('run', 40, elf), null);
  t.is('standing still offers nothing', MoveBudget.offer('walk', 0, elf), null);
  t.eq('moving with nothing declared offers to declare walking', MoveBudget.offer('', 4, elf)?.to, 'walk');
  t.eq('…or running when it went further', MoveBudget.offer('', 10, elf)?.to, 'run');
  t.eq('declared stationary but moved offers a declaration', MoveBudget.offer('still', 3, elf)?.to, 'walk');
  t.is('a vehicle is never offered a declaration', MoveBudget.offer('', 50, MoveBudget.rates({ vehicle: true, speed: 20 })), null);

  /* ── The first-activation prompt ── */
  t.ok('prompts when nothing is declared', MoveBudget.needsPrompt('') === true);
  t.ok('…not when declared', MoveBudget.needsPrompt('walk') === false);
  t.ok('…not once asked (a skip is final for the turn)', MoveBudget.needsPrompt('', { asked: true }) === false);
  t.ok('…not for a vehicle', MoveBudget.needsPrompt('', { vehicle: true }) === false);
  t.ok('words name the band', /running/.test(MoveBudget.describe(10, elf)) && /walk 6, run 18/.test(MoveBudget.describe(10, elf)));

  /* ── Scene units -> metres (SR3 rates are metres) ── */
  t.is('metres are metres', MoveBudget.toMetres(10, 'm'), 10);
  t.ok('feet convert', Math.abs(MoveBudget.toMetres(10, 'ft') - 3.048) < 1e-9);
  t.ok('yards convert', Math.abs(MoveBudget.toMetres(10, 'yd') - 9.144) < 1e-9);
  t.is('kilometres convert', MoveBudget.toMetres(2, 'km'), 2000);
  t.ok('miles convert', Math.abs(MoveBudget.toMetres(1, 'mi') - 1609.344) < 1e-9);
  t.is('the unit text is read loosely', MoveBudget.unitMetres(' Meters '), 1);
  t.is('unknown or empty units count one unit as a metre', MoveBudget.unitMetres('sq'), 1);
  t.is('…and none', MoveBudget.unitMetres(undefined), 1);
  t.is('a 30 ft move is 9.144 m — walking for Quickness 10, not "30"', MoveBudget.band(MoveBudget.toMetres(30, 'ft'), MoveBudget.rates({ quickness: 10 })), 'walk');

  /* ── The memory of what was asked lives on the combatant flag, per Combat Turn ── */
  t.ok('nothing asked on a fresh combatant', MoveBudget.asked(undefined, 1, 'ask') === false);
  const f1 = MoveBudget.mark(undefined, 1, 'ask');
  t.ok('asked once is remembered', MoveBudget.asked(f1, 1, 'ask') === true);
  t.ok('…per question', MoveBudget.asked(f1, 1, 'offer:run') === false);
  t.ok('…and a different Combat Turn starts clean', MoveBudget.asked(f1, 2, 'ask') === false);
  const f2 = MoveBudget.mark(f1, 1, 'offer:run');
  t.ok('a second question keeps the first', MoveBudget.asked(f2, 1, 'ask') && MoveBudget.asked(f2, 1, 'offer:run'));
  t.is('marking twice does not duplicate', MoveBudget.mark(f2, 1, 'ask').keys.length, 2);
  t.is('marking in a new round drops the old round\'s keys', MoveBudget.mark(f2, 2, 'ask').keys.length, 1);

  /* ── Source level: the wiring that cannot be imported without Foundry ── */
  const ruler = readSource('scripts/SR3EMoveRuler.js');
  const combat = readSource('scripts/documents/SR3ECombat.js');
  const main = readSource('scripts/sr3e.js');
  t.ok('the ruler class extends the v14 TokenRuler', /extends foundry\.canvas\.placeables\.tokens\.TokenRuler/.test(ruler));
  t.ok('…colours segments, grid squares and waypoints', ['_getSegmentStyle', '_getGridHighlightStyle', '_getWaypointStyle'].every(m => ruler.includes(m)));
  t.ok('…by the cumulative measured distance (history included)', /waypoint\.measurement\?\.distance/.test(ruler));
  t.ok('…and is installed as CONFIG.Token.rulerClass', /CONFIG\.Token\.rulerClass = SR3ETokenRuler/.test(ruler));
  t.ok('the feature has a GM world setting', /scope: 'world'[^]{0,80}config: true[^]{0,60}Boolean/.test(ruler) && /SETTING = 'moveRuler'/.test(ruler));
  t.ok('…and turning it off falls straight through to the core ruler', /if \(!rates \|\| !style\?\.width\) return style/.test(ruler));
  t.ok('the round\'s distance is Foundry\'s own history total', /MoveBudget\.roundDistance\(movement\)/.test(ruler));
  const R = m => MoveBudget.roundDistance(m);
  t.eq('…the path before this move and the move itself: the first dash counts, a second adds up', [R({ history: { distance: 0 }, passed: { distance: 10 } }), R({ history: { distance: 4 }, passed: { distance: 4 } }), R(undefined)], [10, 8, 0]);
  t.ok('the switch is a dialog the user answers — it only writes on Yes', /if \(yes\) await actor\.update\(\{ 'system\.movementMode': offer\.to \}\)/.test(ruler));
  t.ok('the prompt is for the one who decides for the token', /deciderFor\(actor\) !== game\.user\.id\) return/.test(ruler));
  t.ok('…once per token per Combat Turn, a skip included, remembered on the combatant', /await _claim\(cbt, 'ask'\)/.test(ruler) && /combatant\.setFlag\(SYS, FLAG,/.test(ruler) && /FLAG = 'moveAsked'/.test(ruler));
  t.ok('…the switch offer is remembered the same way', /_claim\(tokenDoc\.combatant, `offer:\$\{offer\.to\}`\)/.test(ruler));
  t.ok('…and the memory is cleared with the Combat Turn upkeep', /unsetFlag\('The2ndChumming3e', 'moveAsked'\)/.test(combat));
  t.ok('measured distance is converted from the scene units to metres before it meets a rate', /toMetres\(MoveBudget\.roundDistance\(movement/.test(ruler) && (ruler.match(/toMetres\(waypoint\.measurement\?\.distance/g) ?? []).length >= 3);
  t.ok('…the label speaks metres', /context\.cost\.units = `m \//.test(ruler));
  t.ok('the tracker row and the HUD are guarded against double insertion', /row\.querySelector\('\.sr3e-move-declare'\)/.test(ruler) && /el\.querySelector\('\.sr3e-move-hud'\)/.test(ruler));
  t.ok('…and only for owners', (ruler.match(/actor\.isOwner/g) ?? []).length >= 2);
  t.ok('the dialog never blocks a move (no preMoveToken)', !/preMoveToken/.test(ruler) && !/preMoveToken/.test(main));
  t.ok('the dialog uses DialogV2.wait, never the old Dialog', /DialogV2\.wait/.test(ruler) && !/new Dialog\(/.test(ruler));
  t.ok('sr3e.js registers it, and the hooks', /SR3EMoveRuler\.register\(\)/.test(main) && /Hooks\.on\('moveToken'/.test(main) && /SR3EMoveRuler\.decorateTracker\(el\)/.test(main) && /SR3EMoveRuler\.decorateHUD\(/.test(main));
  t.ok('…and exposes it on game.sr3e (SR3ECombat reads the setting there)', /game\.sr3e = \{[^}]*\bSR3EMoveRuler\b/.test(main));
  t.ok('the combat keeps the round\'s movement history instead of core\'s per-turn clear', /_clearMovementHistoryOnStartTurn\(combatant, context\)[^]{0,160}SR3EMoveRuler\?\.enabled\) return/.test(combat));
  t.ok('…and clears it with the Combat Turn upkeep', /_endOfTurnReset\(\) \{[^]{0,200}clearMovementHistories/.test(combat));
  t.ok('switching the setting redraws through the token — `ruler.refresh()` alone throws', /onChange:[^\n]*renderFlags\.set\(\{ refreshRuler: true \}\)/.test(ruler));
}
