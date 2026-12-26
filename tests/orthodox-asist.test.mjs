/** The Orthodox decker's interface · Matrix pp.18-21 (TODO 441). Pure rules, plus the wiring. */
import { readFileSync } from 'node:fs';
import { OrthodoxAsist } from '../scripts/data/orthodox-asist.mjs';

export const name = 'orthodox-asist';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  const A = OrthodoxAsist;
  const init = flags => A.initiative({ reaction: 5, intelligence: 6, response: 1, flags });
  const nums = r => [r.reaction, r.dice];

  t.eq('nothing ticked: Reaction + 2×Response, 1 + Response dice (as before)', nums(init({})), [7, 2]);
  t.eq('no Response, nothing ticked: Reaction, 1D6', nums(A.initiative({ reaction: 5 })), [5, 1]);
  t.eq('pure DNI: Intelligence, +2 and +1D6 on hot ASIST (p.18)', nums(init({ pureDNI: true })), [10, 3]);
  t.eq('reality filter: +2 and +1D6 (p.20)', nums(init({ realityFilter: true })), [9, 3]);
  t.eq('everything is cumulative (p.20)', nums(init({ realityFilter: true, pureDNI: true })), [12, 4]);
  t.eq('a borrowed filter gives nothing', nums(init({ realityFilter: true, filterBorrowed: true })), [7, 2]);
  t.eq('borrowed with no filter on is nothing', nums(init({ filterBorrowed: true })), [7, 2]);
  t.eq('trodes: half the Reaction, round down, dice at most 2 (p.18)', nums(init({ trodes: true })), [3, 2]);
  t.eq('trodes cap the dice of a fast rig', nums(init({ trodes: true, realityFilter: true, pureDNI: true })), [6, 2]);
  t.eq('trodes never halve below 1', A.initiative({ reaction: 1, flags: { trodes: true } }).reaction, 1);
  t.eq('…one die stays one die', A.initiative({ reaction: 6, flags: { trodes: true } }).dice, 1);
  t.ok('every effect is a named line', init({ pureDNI: true, realityFilter: true, trodes: true }).lines.length === 5);

  t.eq('the filter takes 1 off the MPCP', A.effectiveMpcp(6, true), 5);
  t.eq('…off by default', A.effectiveMpcp(6, false), 6);
  t.eq('…no deck stays no deck', A.effectiveMpcp(null, true), null);

  const borrowed = { realityFilter: true, filterBorrowed: true };
  t.eq('borrowed filter: +2 TN in VR', A.matrixTN(borrowed, 'VR-Hot').mod, 2);
  t.eq('…in cold VR too', A.matrixTN(borrowed, 'VR-Cold').mod, 2);
  t.eq('…not in Tortoise or AR', [A.matrixTN(borrowed, 'TRM').mod, A.matrixTN(borrowed, 'AR').mod, A.matrixTN(borrowed, '').mod], [0, 0, 0]);
  t.eq('own filter adds no TN', A.matrixTN({ realityFilter: true }, 'VR-Hot').mod, 0);

  const f = (deck, items) => A.flags({ orthodoxDeck: deck }, items);
  t.eq('a default decker has nothing on', Object.values(f({ realityFilter: null, trodes: null }, [])), [false, false, false, false, false, false]);
  t.ok('a reality filter item pre-ticks', f({ realityFilter: null }, ['Reality Filter']).realityFilter);
  t.ok('…and the player can untick it', !f({ realityFilter: false }, ['Reality Filter']).realityFilter);
  t.ok('trodes pre-tick', f({ trodes: null }, ['Trodes']).trodes);
  t.ok('a Trode Jack is not the net', !f({ trodes: null }, ['Trode Jack']).trodes);
  t.ok('a datajack owner is not pre-ticked', !f({ trodes: null }, ['Trodes', 'Datajack']).trodes);

  t.eq('jack out: the IC Rating', A.jackOutTN({ rating: 6 }).tn, 6);
  t.eq('…+2 with the icon down', A.jackOutTN({ rating: 6, iconDown: true }).tn, 8);
  t.eq('…−2 with an ICCM filter (p.21)', A.jackOutTN({ rating: 6, iccm: true }).tn, 4);
  t.eq('…both, plus wounds', A.jackOutTN({ rating: 6, iconDown: true, iccm: true, extra: 2 }).tn, 8);
  t.eq('…never under 2', A.jackOutTN({ rating: 2, iccm: true }).tn, 2);
  t.eq('without ICCM: only the usual attribute', [A.resistAttrs('body', false), A.resistAttrs('willpower', false)], [['body'], ['willpower']]);
  t.eq('with ICCM: Body and Willpower, either kind (p.21)', [A.resistAttrs('body', true), A.resistAttrs('willpower', true)], [['body', 'willpower'], ['body', 'willpower']]);
  t.ok('an ICCM item pre-ticks', f({ iccm: null }, ['ICCM Biofeedback Filter']).iccm);
  t.ok('…and can be unticked', !f({ iccm: false }, ['ICCM Biofeedback Filter']).iccm);

  const ras = (kind, extra = {}) => A.ras({ ruleset: 'orthodox', mode: 'VR-Hot', kind, ...extra }).mod;
  t.eq('RAS override: +8 physical and Perception, nothing on the rest (p.19)', [ras('physical'), ras('perception'), ras('mental')], [8, 8, 0]);
  t.eq('cold ASIST has the override too', ras('physical', { mode: 'VR-Cold' }), 8);
  t.eq('no override: +8 Perception, +4 everything else', [ras('physical', { noRas: true }), ras('perception', { noRas: true }), ras('mental', { noRas: true })], [4, 8, 4]);
  t.eq('not jacked in: nothing', [ras('physical', { mode: '' }), ras('physical', { mode: 'AR' }), ras('perception', { mode: 'TRM' })], [0, 0, 0]);
  t.eq('Defragged is untouched', A.ras({ ruleset: 'defragged', mode: 'VR-Hot' }).mod, 0);
  t.eq('physical attributes and their skills', ['body', 'quickness', 'strength', 'reaction', 'intelligence', 'charisma', 'willpower', ''].map(k => A.kindOf(k)),
    ['physical', 'physical', 'physical', 'physical', 'mental', 'mental', 'mental', 'mental']);
  t.eq('no override: +4 on a Matrix test', A.matrixTN({ noRas: true }, 'VR-Hot').mod, 4);
  t.eq('…stacks with a borrowed filter', A.matrixTN({ noRas: true, realityFilter: true, filterBorrowed: true }, 'VR-Hot').mod, 6);

  const item = read('scripts/documents/SR3EItem.js');
  t.ok('ranged adds the RAS penalty and names it', /perceiveTN \+ ras\.mod;/.test(item) && item.includes('tnBreakdownParts.push(ras.note)'));
  t.ok('melee adds it to each fighter', item.includes('atkPerc + atkRas.mod') && item.includes('defPerc + defRas.mod'));
  t.ok('a throw adds it', item.includes('ras: game.sr3e.SR3EOrthoAsist.ras(actor),'));
  const dlg = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('both roll dialogs show the named line', dlg.split('id="sr-ras-note"').length - 1 === 2 && dlg.includes('data-ras="${rasFor(sk)}"'));
  t.ok('the Perception window offers it, ticked', read('scripts/SR3EPerception.js').includes('id="pc-ras" checked'));

  const card = read('scripts/documents/SR3EActor.js');
  t.ok('the black IC card offers the ICCM tests and the jack-out button', card.includes('OrthodoxAsist.resistAttrs(r.resistAttr, iccm)')
    && card.includes('game.sr3e.SR3EOrthoAsist.jackOutButton(ctx.deckerActorId'));
  t.ok('the jack-out follow-up is registered', card.includes("orthoJackOut:      ['SR3EOrthoAsist', 'onJackOut']"));
  const hooks = read('scripts/sr3e.js');
  t.ok('the jack-out button is the decker\'s alone', /'sr-ortho-jackout-btn',\s+pl => _isDeciderId\(pl\.deckerActorId\)/.test(hooks));
  const flow = read('scripts/SR3EOrthoAsist.js');
  t.ok('the dialog figures its TN from the pure rule, wired by render', flow.includes('OrthodoxAsist.jackOutTN(') && flow.includes('render: (_event, dialog)'));
  const ic = read('scripts/SR3EOrthoIC.js');
  t.ok('sparky offers the Willpower test with ICCM', ic.includes('Resist the sparky jolt (Willpower, ICCM'));
  t.ok('the brain shot pre-ticks from the same flag', ic.includes("OrthodoxAsist.flagsOf(decker).iccm ? 'checked'"));

  const actor = read('scripts/documents/SR3EActor.js');
  const at = actor.indexOf('💻 Orthodox Matrix Init');
  t.ok('Orthodox VR-Hot initiative uses the interface ticks', /OrthodoxAsist\.initiative\(\{[\s\S]{0,300}flagsOf\(this\)/.test(actor.slice(at - 700, at)));
  t.ok('…and lists each line', actor.slice(at, at + 200).includes('asist.lines'));
  t.ok('the Hacking Pool reads the MPCP the filter leaves, Orthodox only', /filterOn = matrixRuleset === 'orthodox'/.test(actor)
    && /HackingPool\.figure\(matrixRuleset, [^\n]*poolMpcp, poolMccp/.test(actor));
  t.ok('the System Test adds the borrowed filter', actor.includes('+ asistTN.mod + wormTN);'));
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  for (const k of ['pureDNI', 'realityFilter', 'filterBorrowed', 'trodes', 'iccm', 'noRas']) t.ok(`the Orthodox Matrix tab ticks ${k}`, sheet.includes(`_tick('${k}'`));
  t.ok('the tick action is registered', sheet.includes('toggleAsist:        SR3EActorSheet._onToggleAsist'));
  const models = read('scripts/data/ActorDataModels.js');
  t.eq('both character and NPC models declare the filter', models.split('realityFilter:').length - 1, 2);
}
