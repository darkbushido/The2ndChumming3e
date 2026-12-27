/**
 * Matrix Defragged v2 — faults found comparing code and book for 0.10.0: icons (agents and IC),
 * the decker's modifiers and skills, and the host's IC.
 */
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { readSource } from './helpers/source.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { MdfRules } = await import('../scripts/data/mdf-rules.mjs');
const { AttackUtility } = await import('../scripts/data/attack-utility.mjs');

export const name = 'matrix-defragged-check';

export async function run(t) {
  const actor = readSource('scripts/documents/SR3EActor.js');

  /* ── Icons ─────────────────────────────────────────────────────────────────── */
  t.is('every icon has ten condition monitor boxes (MDF pp.12, 26)', MdfRules.ICON_BOXES, 10);
  t.ok('…IC and agents both (Defragged)', (actor.match(/woundMax\b[^\n]*MdfRules\.ICON_BOXES;/g) ?? []).length === 2);
  t.eq('an icon attacks at 4 plus its own monitor', [0, 1, 3, 6, 10].map(b => MdfRules.iconTN(b)), [4, 5, 6, 7, 8]);
  const agent = (utils, deck) => { const u = AttackUtility.forAgent(4, utils, deck); return `${u.rating}${u.level}${u.biofeedback ? ' bio' : ''}`; };
  const deck = (rating, level) => ({ item: { id: 'x', name: 'Attack' }, rating, level, biofeedback: false, stated: true });
  t.is('an agent with nothing loaded attacks at (Rating)L (MDF p.36)', agent([], null), '4L');
  t.is('its own utility is used, at its Rating', agent([{ name: 'Attack: Deadly (Overload)', multiplier: 5 }], null), '4D');
  t.is('a weaker shared utility does not replace the (Rating)L', agent([], deck(2, 'L')), '4L');
  t.is('a better shared utility does', agent([], deck(4, 'M')), '4M');
  t.is('a shared utility that is only partly better is left to the GM', agent([{ name: 'Attack: Deadly (Overload)' }], deck(6, 'L')), '4D');
  t.is('a Biofeedback utility of the agent\'s is kept', agent([{ name: 'Attack: Blackout — Moderate (Biofeedback)', multiplier: 10 }], deck(8, 'D')), '4M bio');
  t.ok('blank IC damage falls back to the stat block, then (Rating)L', /IcDamage\.forType\(sys\.icType, rating\)\?\.damage \|\| `\$\{rating\}L`/.test(actor));
  t.ok('Firewall: the host the IC is running on, before the one it is stocked on', /if \(running\) return running\.system\.securityTierThreshold/.test(actor));
}
