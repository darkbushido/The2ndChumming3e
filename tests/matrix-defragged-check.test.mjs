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

  /* ── The decker ────────────────────────────────────────────────────────────── */
  t.eq('Tortoise +2, no other mode (MDF pp.10, 15)', ['TRM', 'AR', 'VR-Cold', 'VR-Hot', ''].map(m => MdfRules.tortoisePenalty(m)), [2, 0, 0, 0, 0]);
  t.ok('…part of the penalty every decker roll takes', /return this\._matrixDeckPenalty\(\) \+ this\._matrixTortoisePenalty\(\);/.test(actor));
  t.ok('…and of log on / log off', /test\.tn \+= actor\._matrixTortoisePenalty/.test(readSource('scripts/SR3EHostRun.js')));
  t.ok('a prompt with Overwatch on rolls Hacking', MdfRules.isHackingPrompt({ overwatchOnFail: true }));
  t.ok('…as does the shipped Reboot Node (MDF p.19)', MdfRules.isHackingPrompt({ name: 'Reboot Node', test: 'Passcodes or Hacking vs Sys/Sec', overwatchOnFail: false }));
  t.ok('…and a Computer prompt does not', !MdfRules.isHackingPrompt({ name: 'Host Services', test: 'Computer vs System' }));
  t.ok('the host alert reaches Hacking tests only (MDF p.25)', /const alertPenalty = isHacking \? /.test(actor));
  t.ok('the Hacking action rolls Hacking, never Computer outright (MDF p.11)', /const hackSkill = this\.items\.find\(i => i\.type === 'skill' && \/hacking\/i\.test/.test(actor));
  t.ok('an attack utility that misses the Threshold adds no Overwatch (MDF p.23)', /if \(!pc\.isOffensive && pc\.hostActorId/.test(actor));
  const rolls = [6, 2, 3, 6, 6, 1];
  t.eq('an IC defence rolls its sixes again', MdfRules.iconDefence(3, 8, () => rolls.shift()), { faces: [8, 3, 12], hits: 2 });
  t.ok('…against its own TN', /MdfRules\.iconDefence\(icRating, icTN,/.test(actor));

  /* ── The host's IC ─────────────────────────────────────────────────────────── */
  const host = () => ({ system: { securityTierName: 'Red' } });
  const move = (system, changes, orthodox) => MdfRules.deployTier({ type: 'ic', system }, { system: changes }, host, orthodox);
  t.is('an IC put on a host takes its Security Tier (MDF p.36)', move({ activeHostId: '' }, { activeHostId: 'h' }), 'Red');
  t.is('…a later edit on the same host keeps the GM\'s', move({ activeHostId: 'h' }, { activeHostId: 'h' }), null);
  t.is('…Orthodox is left alone', move({ activeHostId: '' }, { activeHostId: 'h' }, true), null);
  t.is('…a decker is not an IC', MdfRules.deployTier({ type: 'character', system: {} }, { system: { activeHostId: 'h' } }, host), null);
  t.ok('…applied to every update', /MdfRules\.deployTier\(actor, changes/.test(readSource('scripts/sr3e.js')));
  t.ok('a generated IC gets its codes at its own Rating (MDF pp.40-44)',
    /IcDamage\.forType\(p\.name, p\.rating\);\s+if \(codes\) Object\.assign\(data\.system/.test(readSource('scripts/SR3EMatrixGenerator.js')));
}
