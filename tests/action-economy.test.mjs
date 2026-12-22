/**
 * The action economy — one Combat Phase, what each action costs, and the GM's undo · TODO 48.
 *
 * Rules (`scripts/data/action-economy.mjs`) from SR3 pp.105-108; the wiring source-level, since the
 * tracker and the roll flows cannot run without Foundry.
 */
import { readSource } from './helpers/source.mjs';
import { ActionEconomy, ACTIONS } from '../scripts/data/action-economy.mjs';

export const name = 'action-economy';
const read = readSource;

export async function run(t) {
  const E = ActionEconomy;

  /* ── What a phase holds · p.105, p.107 ─────────────────────────────────────── */
  const two = E.charge(E.charge(E.empty('1|0'), 'fireWeapon').ledger, 'readyWeapon').ledger;
  t.eq('two Simple Actions fit ("up to two Simple Actions or one Complex Action", p.105)', [two.simple, E.charge(E.empty(), 'fireWeapon').over], [2, false]);
  t.ok('a third Simple does not fit — recorded anyway, flagged', E.charge(two, 'fireWeapon').over && E.charge(two, 'fireWeapon').ledger.simple === 3);
  t.ok('a Complex after a Simple does not fit', E.charge(E.charge(E.empty(), 'fireWeapon').ledger, 'meleeAttack').over);
  const cx = E.charge(E.empty(), 'castSpell').ledger;
  t.ok('a Simple after a Complex does not fit ("may not take Simple Actions", p.107)', E.charge(cx, 'fireWeapon').over);
  t.ok('…but a Free still does ("may also take a Free Action", p.107)', !E.charge(cx, 'dropObject').over);
  t.ok('the Free does not use up a Simple slot', !E.charge(E.charge(E.empty(), 'dropObject').ledger, 'fireWeapon').over
    && !E.charge(E.charge(E.charge(E.empty(), 'dropObject').ledger, 'fireWeapon').ledger, 'readyWeapon').over);
  t.ok('only one Free per phase', E.charge(E.charge(E.empty(), 'dropObject').ledger, 'freeAction').over);
  t.eq('remaining after one Simple', E.remaining(E.charge(E.empty(), 'fireWeapon').ledger), { simple: 1, complex: 0, free: 1 });

  /* ── Costs, from the page ──────────────────────────────────────────────────── */
  t.is('SA / BF / SS fire a weapon — Simple (p.106)', ACTIONS[E.fireAction('SA')].cost, 'simple');
  t.is('FULL AUTO is a different action — Complex (p.108)', ACTIONS[E.fireAction('FA')].cost, 'complex');
  t.eq('the Complex actions of p.107-108',
    ['meleeAttack', 'castSpell', 'fireVehicleWeapon', 'reloadFirearm', 'summonSpirit', 'useSkill'].map(k => ACTIONS[k].cost),
    Array(6).fill('complex'));
  t.eq('the Simple ones of p.106-107',
    ['throwWeapon', 'insertClip', 'removeClip', 'readyWeapon', 'quickDraw', 'takeAim', 'observeInDetail'].map(k => ACTIONS[k].cost),
    Array(7).fill('simple'));
  t.ok('every action cites its page', Object.values(ACTIONS).every(a => /^(SR3 p\.(10[5-8]|172|18[67]|22[46])|MDF p\.8|SR3 p\.15[67])$/.test(a.page)));
  t.ok('nothing reactive is in the table — dodge, soak, resistance cost the defender nothing',
    !Object.keys(ACTIONS).some(k => /dodge|soak|resist|defen|initiative/i.test(k)));

  /* ── A ledger belongs to one phase ─────────────────────────────────────────── */
  t.eq('a ledger from another phase reads as empty — nothing has to clear it', E.ledgerFor(two, '1|1'), E.empty('1|1'));
  t.is('…and this phase\'s reads back', E.ledgerFor(two, '1|0').simple, 2);

  // TODO 206 (reported 2026-10-11): a character's second Initiative Pass is the SAME combatant (the
  // same `turn`) in the same round, so it read the first pass's two Simple Actions. The queue slot
  // makes it a different phase.
  const pass1 = E.phaseKey(1, 0, 0), pass2 = E.phaseKey(1, 0, 3);
  t.ok('the same combatant in a later pass is a different phase', pass1 !== pass2);
  const spent = E.charge(E.charge(E.empty(pass1), 'simpleAction').ledger, 'simpleAction').ledger;
  t.is('…so their second pass starts with no actions taken', E.ledgerFor(spent, pass2).simple, 0);
  t.is('…while the first pass still reads its own two', E.ledgerFor(spent, pass1).simple, 2);
  t.is('no queue yet (a combat not started) keeps the plain key', E.phaseKey(2, 1), '2|1');
  t.is('uncharge frees the slot', E.uncharge(two, 1).simple, 1);


  /* ── The GM's undo ─────────────────────────────────────────────────────────── */
  const before = { system: { combatPoolSpent: 0, roundsFiredThisPhase: 0, karmaPool: 3, nuyen: 500 },
    items: [{ id: 'g', name: 'Predator', type: 'firearm', system: { loadedRounds: 15, loadedAmmoType: 'regular' } },
            { id: 'k', name: 'Knife', type: 'thrown', system: { quantity: 3 } },
            { id: 's', name: 'Sorcery', type: 'skill', system: { rating: 5 } }] };
  const snap = E.snapshot(before, 1000);
  t.eq('the snapshot holds what an action can spend — and nothing else (not nuyen, not skills)',
    [Object.keys(snap.actor).sort(), Object.keys(snap.items).sort()], [['aim', 'combatPoolSpent', 'karmaPool', 'roundsFiredThisPhase', 'targetsThisPhase'], ['g', 'k']]);
  // (targetsThisPhase — who was shot at, TODO 56.2 — is always snapshotted, as the empty record if unset.)
  const after = { system: { ...before.system, combatPoolSpent: 4, roundsFiredThisPhase: 3 },
    items: [{ ...before.items[0], system: { loadedRounds: 12, loadedAmmoType: 'regular' } }, before.items[2]] };
  const plan = E.restorePlan(snap, after);
  t.eq('the undo puts back the pool dice, the recoil count and the rounds fired',
    plan.filter(p => !p.gone).map(p => `${p.field}:${p.now}→${p.back}`),
    ['combatPoolSpent:4→0', 'roundsFiredThisPhase:3→0', 'loadedRounds:12→15']);
  t.ok('…and says so when an item has gone since (the last knife thrown)', plan.some(p => p.gone && p.name === 'Knife'));
  t.eq('nothing changed → nothing to put back', E.restorePlan(snap, before), []);
  t.ok('the snapshot rides on the ledger entry', E.charge(E.empty(), 'fireWeapon', 'x', 'GM', snap).ledger.log[0].snap.at === 1000);

  /* ── Every charge in a flow carries its snapshot · TODO 152 ────────────────── */
  const pending = { phase: '1|0', snap };
  t.ok('the flow\'s snapshot is handed to every charge made in its phase', E.pendingSnap(pending, '1|0') === snap);
  t.is('…never to a charge in another phase', E.pendingSnap(pending, '2|0'), null);
  t.is('…and nothing when no flow began', E.pendingSnap(undefined, '1|0'), null);
  // Ready Weapon then Fire Weapon in one flow: the undo's default is the LAST entry, the shot. It used
  // to hold no snapshot (the Ready took it), so the first ↺ put nothing back.
  const flow = [['readyWeapon'], ['fireWeapon']].reduce((l, [k]) => E.charge(l, k, k, 'P', E.pendingSnap(pending, '1|0')).ledger, E.empty('1|0'));
  t.eq('undoing the last entry of a two-charge flow puts back what the flow spent',
    E.restorePlan(flow.log.at(-1).snap, after).filter(p => !p.gone).map(p => p.field),
    ['combatPoolSpent', 'roundsFiredThisPhase', 'loadedRounds']);

  /* ── Wiring ───────────────────────────────────────────────────────────────── */
  const item = read('scripts/documents/SR3EItem.js');
  const main = read('scripts/sr3e.js');
  const led  = read('scripts/SR3EActionLedger.js');
  // TODO 350: activeFor searched only game.combat (the combat THIS client views) — a player viewing another
  // encounter had every action silently uncharged. With no combat given it now tries every started combat.
  {
    const { SR3EActionLedger } = await import('../scripts/SR3EActionLedger.js');
    const actor = { id: 'A1', isToken: false };
    const cbt = { actorId: 'A1' };
    const ours = { started: true, combatant: cbt };
    const other = { started: true, combatant: { actorId: 'B2' } };
    const was = globalThis.game;
    globalThis.game = { combat: other, combats: { contents: [other, ours] } };
    try {
      t.is('the acting combatant is found in a combat this client is not viewing (TODO 350)', SR3EActionLedger.activeFor(actor), cbt);
      globalThis.game = { combat: other, combats: { contents: [other] } };
      t.is('…and nobody when it is not their phase anywhere', SR3EActionLedger.activeFor(actor), null);
      t.is('an explicit combat is still the only one asked', SR3EActionLedger.activeFor(actor, other), null);
    } finally { globalThis.game = was; }
  }
  const summ = read('scripts/documents/SR3ESpiritSummoning.js');
  t.ok('the old GM-local Map is gone', !/_actionTracker/.test(main));
  t.ok('the tracker renders for everyone (no isGM gate around it)', /SR3EActionLedger\.renderTracker\(combat, el\);/.test(main));
  t.ok('the ledger is a combatant flag, written by the GM through sr3e.action.charge',
    /setFlag\(FLAG, KEY, ledger\)/.test(led) && /CONFIG\.queries\['sr3e\.action\.charge'\]/.test(led) && /assertActiveGM/.test(led));
  t.ok('a charge never advances the turn — only the GM\'s Complex / second Simple do',
    (led.match(/nextTurn\(\)/g) ?? []).length === 2 && !/charge[\s\S]{0,400}nextTurn/.test(led.slice(led.indexOf('static async charge'), led.indexOf('static async write'))));
  t.ok('the GM\'s second Simple button lights up once two Simples are taken (TODO 141)', /sr3e-act-simple2\$\{l\.simple > 1 \? ' used' : ''\}/.test(led));
  // TODO 211 — the tracker reads "Complex OR two Simples, plus a Free", not three side-by-side actions.
  const trackerSrc = led.slice(led.indexOf('static renderTracker'), led.indexOf('static async openUndo'));
  const pipsSrc = trackerSrc.slice(trackerSrc.indexOf('sr3e-pips'), trackerSrc.indexOf('sr3e-act-buttons'));
  const btnsSrc = trackerSrc.slice(trackerSrc.indexOf('sr3e-act-buttons'), trackerSrc.indexOf('sr3e-act-undo"'));
  const orderOf = (src, parts) => parts.map(p => src.indexOf(p));
  const inOrder = a => a.every((x, i) => x >= 0 && (i === 0 || x > a[i - 1]));
  t.ok('the pips read [Complex] or [Simple][Simple] + Free, in that order (TODO 211)',
    inOrder(orderOf(pipsSrc, ["'complex'", 'sr3e-act-or', "'simple'", 'sr3e-act-plus', "'free'"])) && /\+ Free/.test(pipsSrc));
  t.ok('the two Simple pips share one group, apart from the Complex pip',
    /sr3e-act-simple-group">\$\{pip\(l\.simple > 0[^}]*\}\$\{pip\(l\.simple > 1/.test(pipsSrc));
  t.ok('the GM buttons read Complex or Simple Simple, then the undo (TODO 211)',
    inOrder(orderOf(btnsSrc, ['sr3e-act-complex', 'sr3e-act-or', 'sr3e-act-simple1', 'sr3e-act-simple2'])));
  t.ok('the grouping is styled with existing custom properties',
    /\.sr3e-act-or[^{]*\{[^}]*var\(--sr-muted/.test(read('styles/sr3e.css')) && /\.sr3e-act-plus/.test(read('styles/sr3e.css')));
  const chargeSrc = led.slice(led.indexOf('static async charge'), led.indexOf('static async write'));
  t.ok('a charge does not use up the flow\'s snapshot — the next charge in the flow needs it too (TODO 152)',
    !/_pending\.delete/.test(led) && /ActionEconomy\.pendingSnap\(SR3EActionLedger\._pending\.get\(actor\.uuid\), SR3EActionLedger\.phase\(cbt\.parent\)\)/.test(chargeSrc));
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the sheet\'s ✋ Ready snapshots before it charges, so it never carries the last flow\'s snapshot',
    /_onToggleReady[\s\S]{0,400}if \(now\) game\.sr3e\.SR3EActionLedger\?\.begin\(this\.actor\);[\s\S]{0,200}if \(now\) game\.sr3e\.SR3EActionLedger\?\.charge\(this\.actor, 'readyWeapon'/.test(sheet));
  const charges = ['useSkill', 'meleeAttack', 'castSpell', 'fireVehicleWeapon', 'readyWeapon', 'removeClip', 'insertClip', 'reloadFirearm'];
  t.eq('every flow charges its action', charges.filter(k => !new RegExp(`charge\\([^)]*'${k}'`).test(item)), []);
  // TODO 340: with ammunition tracking off, reload() returned before it charged anything.
  const reloadSrc = item.slice(item.indexOf('    if (!trackOn) {'), item.indexOf('  async unload() {'));
  t.ok('a reload with ammunition tracking OFF still charges its actions (TODO 340)',
    /if \(!trackOn\) \{[\s\S]{0,400}SR3EItem\._chargeReload\(actor, this, ammo\.system, Math\.max\(0, magSize - \(current\.rounds \|\| 0\)\), gunMech\);[\s\S]{0,120}return;/.test(reloadSrc));
  t.ok('…and with tracking on, for what was actually taken', /SR3EItem\._chargeReload\(actor, this, ammo\.system, plan\.taken, gunMech\)/.test(reloadSrc));
  t.ok('firearms are charged by fire mode, thrown weapons as Throw Weapon',
    /_isConsumable\(\) \? 'throwWeapon' : _pair \? Hands\.pairAction\(fireModeResult\?\.mode, _pair\.mode\) : game\.sr3e\.SR3EActionLedger\.rules\.fireAction\(fireModeResult\?\.mode\)/.test(item));   // two guns: one action (TODO 49)
  t.ok('nature spirits and spirits of the elements are a Complex Action (elementals take hours)', /spiritDef\.category === 'nature' \|\| spiritDef\.category === 'element'\) game\.sr3e\.SR3EActionLedger\?\.charge\(conjurer, 'summonSpirit'/.test(summ));
  t.is('every flow snapshots at its start, for the undo', (item.match(/SR3EActionLedger\?\.begin\(actor\)/g) ?? []).length + (summ.match(/begin\(conjurer\)/g) ?? []).length, 8);   // 8: unload (TODO 134)
  t.ok('the dodge, soak and resistance handlers never charge', !/charge\(/.test(
    ['static async handleDodgeDeclare', 'static async handleSoakRollClick'].map(h => {
      const a = read('scripts/documents/SR3EActor.js'); const i = a.indexOf(h); return i < 0 ? '' : a.slice(i, i + 3000); }).join('')));
  t.ok('the phase key carries the combat queue\'s slot, so each pass is its own phase (TODO 206)',
    /phaseKey\(combat\?\.round, combat\?\.turn, combat\?\.flags\?\.The2ndChumming3e\?\.queueIndex \?\? null\)/.test(led));
  t.ok('the undo is GM only, a ticked list, and frees the slot', /static async openUndo[\s\S]{0,120}if \(!game\.user\.isGM\) return;/.test(led)
    && /class="sr3e-undo-val"[^>]*checked/.test(led) && /ActionEconomy\.uncharge\(SR3EActionLedger\.ledgerOf\(cbt\), chosen\.idx\)/.test(led));
}
