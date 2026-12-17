/**
 * The Sling Launcher ranges and scatters as an aerodynamic grenade, and two anchors change it · CC p.13, SR3 p.119 (TODO 413).
 */
import { SlingLauncher } from '../scripts/data/sling-launcher.mjs';
import { SR3E } from '../scripts/config.js';
import { readSource } from './helpers/source.mjs';

export const name = 'sling-launcher';

const read = p => readSource(p);

export async function run(t) {
  // Which item is it.
  t.ok('the pack\'s Sling Launcher', SlingLauncher.is({ type: 'projectile', name: 'Sling Launcher', system: { category: 'SL' } }));
  t.ok('an imported name', SlingLauncher.is({ type: 'projectile', name: 'Sling Launcher (for 3 STR)(SL)', system: { category: 'SH' } }));
  t.ok('…or the SL code alone', SlingLauncher.is({ type: 'projectile', name: 'Big Y', system: { category: 'SL' } }));
  t.ok('the Sling Shot is not (it keeps the shuriken range, TODO 411)', !SlingLauncher.is({ type: 'projectile', name: 'Sling Shot', system: { category: 'SH' } }));
  t.ok('a thrown item is not', !SlingLauncher.is({ type: 'thrown', name: 'Sling Launcher', system: { category: 'SL' } }));

  // It uses the aerodynamic grenade's row — SR3 p.119: Short ×3, Medium ×5, Long ×20, Extreme ×30; 2D6 scatter.
  const row = SR3E.grenadeTypes[SlingLauncher.GRENADE_TYPE];
  t.eq('the aerodynamic range multipliers (SR3 p.119)', row.rangeMult, [3, 5, 20, 30]);
  t.is('…and 2D6 scatter', row.scatterDice, 2);
  t.ok('…which is not the standard grenade\'s row', JSON.stringify(row.rangeMult) !== JSON.stringify(SR3E.grenadeTypes.standard.rangeMult));

  // Two anchors: +1 TN, +1 scatter die (CC p.13).
  t.is('no anchors: no change to the target number', SlingLauncher.tnMod(false), 0);
  t.is('two anchors: +1 target number', SlingLauncher.tnMod(true), 1);
  t.is('two anchors: 3 scatter dice for 2', SlingLauncher.scatterDice(2, true), 3);
  t.is('…none: 2', SlingLauncher.scatterDice(2, false), 2);
  t.is('the extra die carried to the resolver', SlingLauncher.extraScatterDice(true), 1);
  t.is('…none without anchors', SlingLauncher.extraScatterDice(false), 0);

  // The lowest Strength of the three sets range.
  t.is('alone: your own Strength', SlingLauncher.strength(6, [3, 2], false), 6);
  t.is('anchored: the lowest of the three', SlingLauncher.strength(6, [4, 3], true), 3);
  t.is('…even when the drawer is the weakest', SlingLauncher.strength(2, [4, 3], true), 2);
  t.is('a blank anchor is ignored', SlingLauncher.strength(6, [4, NaN], true), 4);
  t.is('no Strength at all: null', SlingLauncher.strength(0, [], false), null);

  // Each must meet the Strength Minimum (5): said, never refused.
  t.eq('everyone meets it', SlingLauncher.short(5, 5, [6, 7], true), []);
  t.eq('an anchor under it is named', SlingLauncher.short(5, 6, [4, 7], true), [{ who: 'anchor 1', str: 4 }]);
  t.eq('the drawer under it is named', SlingLauncher.short(5, 3, [], false), [{ who: 'drawer', str: 3 }]);
  t.eq('anchors who are not holding it do not count', SlingLauncher.short(5, 6, [1, 1], false), []);
  const notes = SlingLauncher.setupNotes({ strMin: 5, drawer: 6, anchors: [4, 7], anchored: true });
  t.ok('the notes name the anchored range and the weak anchor', notes.length === 2 && /lowest Strength of the three \(4\)/.test(notes[0]) && /anchor 1/.test(notes[1]));

  // Wiring (sheet and dialog code cannot be imported without Foundry).
  const item = read('scripts/documents/SR3EItem.js');
  const actor = read('scripts/documents/SR3EActor.js');
  t.ok('a Sling Launcher takes the area path whatever its AoE box says', /const isAoE = sling \|\| \(this\.system\.isAoE \?\? false\);/.test(item));
  t.ok('its payload is asked before the template is placed', /slingSetup = await SR3EItem\._promptSlingSetup\(actor, this\)[\s\S]*?_placeBlastTemplate/.test(item));
  t.ok('anchors add 1 to the target number', /pre\.mod \+= SlingLauncher\.tnMod\(true\)/.test(item));
  t.ok('range is read at the lowest Strength', /opts\.slingStrength \?\?/.test(item) && /slingStrength: sling \? slingSetup\.strength : null/.test(item));
  t.ok('only the aerodynamic row is offered', /!opts\.slingStrength \|\| k === SlingLauncher\.GRENADE_TYPE/.test(item));
  t.ok('the extra scatter die rides the roll', /options\.aoeScatterDice\s+= sling \? SlingLauncher\.extraScatterDice\(slingSetup\.anchored\) : 0/.test(item));
  t.ok('the grenade it threw is used up', /if \(sling && grenade\) await grenade\._consumeThrown\(\)/.test(item));
  t.is('the extra die is carried through every explosion', (actor.match(/aoeScatterDice: (options|state)\.aoeScatterDice \?\? 0/g) ?? []).length, 3);
  t.ok('the resolver rolls it', /\(gCfg\.scatterDice \?\? 1\) \+ Math\.max\(0, Number\(state\.aoeScatterDice\) \|\| 0\)/.test(actor));
}
