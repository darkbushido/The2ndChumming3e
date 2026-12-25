/** The host run's Foundry wiring (TODO 120) — source-level: the sheet, cards and hooks can't be imported without Foundry. */
import { readSource } from './helpers/source.mjs';
import { OpenSteps, STEP_BUTTONS } from '../scripts/data/open-steps.mjs';

export const name = 'host-run-wiring';
const read = readSource;

export async function run(t) {
  const hr = read('scripts/SR3EHostRun.js');
  const sr = read('scripts/sr3e.js');
  const host = read('scripts/sheets/SR3EHostSheet.js');
  const actor = read('scripts/documents/SR3EActor.js');

  // Registered, reachable.
  t.ok('SR3EHostRun is on game.sr3e', /game\.sr3e\.SR3EHostRun = SR3EHostRun;/.test(sr));
  t.ok('the Logon / Terminate Session follow-up is registered', /hostRunTest:\s+\['SR3EHostRun', 'testRolled'\]/.test(actor));

  // Found live 2026-12-25: the IC card's "Attack: Killjoy" opened on the ordinary attack.
  t.ok('the Biofeedback button opens the dialog on the Biofeedback attack', hr.includes("rollICAttack({ bio: kind === 'attack-bio' })") && actor.includes(`<option value="bio"\${bio ? ' selected' : ''}>`));

  // Defragged only; the GM starts and ends it.
  t.ok('start refuses nothing but warns under Orthodox', /isDefragged\(\)[\s\S]{0,40}ui\.notifications\.warn\('The host run is Matrix Defragged only/.test(hr));
  t.ok('start/end are GM-only', /static async start\(host\) \{\s*if \(!game\.user\.isGM/.test(hr) && /static async end\(host\) \{[\s\S]{0,80}!game\.user\.isGM/.test(hr));
  t.ok('end clears only the flag', /-=\$\{HostRun\.FLAG\}/.test(hr) && !/deleteEmbeddedDocuments/.test(hr));
  t.ok('the host sheet has ▶ Start host run and ■ End run', host.includes('data-action="startHostRun"') && host.includes('data-action="endHostRun"'));

  // The turn card: active GM only, deduped, whispered.
  t.ok('the turn card is posted by the active GM only', /static async postTurnCard\(combat\) \{\s*if \(!game\.users\?\.activeGM\?\.isSelf\) return;/.test(hr));
  t.ok('…deduped by turn key', hr.includes('HostRun.turnKey(') && hr.includes('SR3EHostRun._lastKey = key'));
  t.ok('an updateCombat hook posts it', /Hooks\.on\('updateCombat'[\s\S]{0,300}SR3EHostRun\.postTurnCard\(combat\)/.test(sr));
  t.ok('the plain IC prompt stands aside during a run', sr.includes('if (SR3EHostRun.current(combat)) return;'));

  // Buttons: one-shot and permission-gated (CLAUDE.md, "One-shot button guard").
  for (const [cls, tag] of [['sr-hostrun-btn', 'hostrun'], ['sr-hostrun-after-btn', 'hostrunafter']]) {
    const block = sr.slice(sr.indexOf(`.${cls}'`), sr.indexOf(`.${cls}'`) + 900);
    t.ok(`${cls}: _checkBtn + _claimBtn`, block.includes(`_checkBtn(btn, mid, '${tag}', i)`) && block.includes(`_claimBtn(btn, mid, '${tag}', i)`));
    t.ok(`${cls}: permission-gated at render`, /_denyBtn\(btn,/.test(block));
  }
  const runBlock = sr.slice(sr.indexOf(".sr-hostrun-btn'"), sr.indexOf(".sr-hostrun-btn'") + 600);
  t.ok('a decker\'s action rolls → exactly one user (_isDecider); IC → GM', runBlock.includes('_isDecider(p)') && runBlock.includes('game.user.isGM'));

  // Offer, never apply: actions start the existing flows; Move and outcomes are clicks.
  t.ok('actions reuse the existing rolls', ['rollNodePrompt(', 'rollHackingAction()', 'rollCybercombat()', 'rollICAttack({ bio'].every(f => hr.includes(f)));
  t.ok('every run action charges the Complex Matrix action', (hr.match(/charge\(actor, 'matrixAction'/g) ?? []).length >= 2);
  t.ok('a failed log off OFFERS Dumpshock (posts the card, applies nothing)', /'dumpshock'[\s\S]{0,200}_postDefraggedDumpshock/.test(hr));
  t.ok('the roll never writes the host — only the clicked outcome does', !/static async testRolled[\s\S]*?update\(/.test(hr.slice(hr.indexOf('static async testRolled'), hr.indexOf('static async after'))));
  t.ok('players write through the GM (sr3e.actor.set)', hr.includes("asGM('sr3e.actor.set'"));
  t.ok('no Hooks.on(renderDialogV2) in the run', !hr.includes("renderDialogV2"));

  // ⏳ open steps: the Sheaf card is one GM decision.
  t.ok('the Sheaf activate button is a step', OpenSteps.isStep('sheaf-activate-btn'));
  t.ok('…one decision across its three buttons', STEP_BUTTONS['sheaf-activate-btn'].oneOf === true);
  t.eq('Public taken → Silent and No are done too', [0, 1, 2].map(i => OpenSteps.isDone('sheaf-activate-btn', i, { 'step:sheaf-activate-btn:0': {} })), [true, true, true]);
  const sheafBtns = [0, 1, 2].map(() => ({ cls: 'sheaf-activate-btn', payload: '{}' }));
  t.eq('the Sheaf card is listed as ONE open step, not three (live walk 2026-12-01)', OpenSteps.open(OpenSteps.stepsOf(sheafBtns, {})).length, 1);
  t.eq('…and none once any of its buttons is clicked', OpenSteps.open(OpenSteps.stepsOf(sheafBtns, { 'step:sheaf-activate-btn:2': {} })).length, 0);
  t.eq('two soak buttons stay two steps', OpenSteps.stepsOf([{ cls: 'sr-soak-btn', payload: '{}' }, { cls: 'sr-soak-btn', payload: '{}' }], {}).length, 2);
  t.eq('a normal step is still per button', OpenSteps.isDone('sr-soak-btn', 1, { 'step:sr-soak-btn:0': {} }), false);

  // TODO 128: the offset offered on the Sheaf card, the stocking summary on the host sheet.
  t.ok('the Sheaf card offers the IC Initiative offset in an editable field', actor.includes('class="sheaf-ic-offset" value="${_pen}"'));
  t.ok('activating reads that field', sr.includes(".querySelector('.sheaf-ic-offset')") && sr.includes('rollTriggeredICInitiative(game.combat, created, offsetInput'));
  t.ok('a given offset skips the dialog', /offsetFromCard !== null[\s\S]{0,200}_rollICInitiativeWith\(combat, combatants, Number\(offsetFromCard\)\)/.test(actor));
  // Found in the live walk (2026-12-01).
  t.ok('start and end redraw an open host sheet (its ▶/■ reads the Combat)',
    (hr.match(/host\??\.sheet\?\.rendered\) host\.sheet\.render\(\)/g) ?? []).length === 2);
  t.ok('a second card button warns from the action ledger', /actedThisPass = cbt \?[\s\S]{0,140}ledgerOf\(cbt\)[\s\S]{0,120}matrixAction/.test(hr)
    && hr.includes('HostRun.actionWarnings({ onTurn, actedThisPass })'));
  t.ok("Terminate Session honours the host sheet's 🔒 as well as the decker's own Link-Locked",
    /logOffTest\(!!\(actor\.system\?\.linkLocked \|\| userRow\?\.linkLocked\)\)/.test(hr));
  t.ok('the host sheet shows the stocking summary', host.includes('${this._stockingSummary(sys)}') && host.includes('SheafRules.stockingReport('));
}
