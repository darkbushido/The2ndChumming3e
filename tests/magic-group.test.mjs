/**
 * Magical groups and strictures · MitS pp.62-65 (TODO 378). The rules are pure; the window, the Magic tab and the
 * award flows are checked at source level (they can't be imported without Foundry).
 */
import { readFileSync } from 'node:fs';
const { MagicGroups: G } = await import('../scripts/data/magic-group.mjs');

export const name = 'magic-group';

const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const group = (extra = {}) => G.normalize({ id: 'g1', name: 'Order', ...extra });

export async function run(t) {
  t.is('thirteen strictures, three of them for the whole group', `${G.STRICTURES.length}/${G.STRICTURES.filter(s => s.group).map(s => s.key).join()}`, '13/limited,link,oath');
  t.is('a stored group keeps only real strictures', group({ strictures: ['oath', 'nope'] }).strictures.join(), 'oath');
  t.is('size = actor members + the ones with no sheet', G.size(group({ members: [{ ref: 'a' }, { ref: 'b' }], others: 5 })), 7);
  t.is('membership is by ref', G.memberOf([group({ members: [{ ref: 'a' }] })], 'a').length + G.memberOf([group({ members: [{ ref: 'a' }] })], 'z').length, 1);

  /* ── Joining (p.65) ────────────────────────────────────────────────────────── */
  t.is('TN = current membership', G.joinTN({ size: 9 }), 9);
  t.is('…less the applicant’s initiate grade', G.joinTN({ size: 9, grade: 2 }), 7);
  t.is('…+2 for each lost Magic point not geased', G.joinTN({ size: 9, ungeased: 2 }), 13);
  t.is('second try: the TN is halved, rounded up', G.joinTN({ size: 9, failures: 1 }), 5);
  t.is('never under 2', G.joinTN({ size: 2, grade: 6 }), 2);
  t.ok('one success admits', G.admitted(1) && !G.admitted(0));
  t.ok('two failures and they can never be admitted', !G.barred(1) && G.barred(2));
  t.is('joining costs 3 Karma', G.JOIN_KARMA, 3);

  /* ── The Magical Link Test (p.65; the book's Neddy example) ────────────────── */
  t.is('two traditions, two strictures, a prior initiate: TN 10', G.linkTN({ traditions: 2, strictures: 2, priorInitiate: true }), 10);
  t.is('…plus a month of dedicated work: 9', G.linkTN({ traditions: 2, strictures: 2, priorInitiate: true, dedicatedMonths: 1 }), 9);
  t.is('…an adept tradition, a third stricture, a month: 10', G.linkTN({ traditions: 3, strictures: 3, priorInitiate: true, dedicatedMonths: 1 }), 10);
  t.is('base TN 12', G.linkTN(), 12);
  t.is('never under 2', G.linkTN({ strictures: 13 }), 2);
  t.is('one die per member plus bought dice, 3 Karma each', `${G.linkDice(3, 2)}/${G.diceCost(2)}`, '5/6');
  t.ok('a success makes the link', G.linkMade(1) && !G.linkMade(0));
  t.ok('changing a linked group’s strictures breaks its link; reordering them does not',
    G.strictureChangeBreaksLink({ linked: true, strictures: ['oath'] }, { strictures: ['oath', 'deed'] })
    && !G.strictureChangeBreaksLink({ linked: true, strictures: ['deed', 'oath'] }, { strictures: ['oath', 'deed'] })
    && !G.strictureChangeBreaksLink({ linked: false, strictures: [] }, { strictures: ['oath'] }));

  /* ── Breaking a stricture (p.62; Rikki Ratboy) ─────────────────────────────── */
  const b = [G.breach('g1', 'secrecy'), G.breach('g1', 'ritual'), G.breach('g1', 'ritual'), G.breach('g2', 'deed')];
  t.is('three violations of two strictures need three successes, and only this group’s', G.breachNeeded(b, 'g1'), 3);
  t.is('TN twice the grade sought (grade 3 → 6)', G.breachTN(3), 6);
  t.ok('passing needs that many successes', G.breachPassed(3, 3) && !G.breachPassed(2, 3));
  t.is('a pass wipes that group’s tally only', G.wipe(b, 'g1').map(x => x.groupId).join(), 'g2');

  /* ── Exclusive membership, the oath, sacrifice ─────────────────────────────── */
  const ex = group({ id: 'x', strictures: ['membership'] }), open = group({ id: 'o' }), ex2 = group({ id: 'y', strictures: ['membership'] });
  t.is('initiating elsewhere breaks your exclusive group', G.exclusiveBreaches([ex, open], 'o').join(), 'x');
  t.is('…joining one exclusive group from another violates both', G.exclusiveBreaches([ex, ex2], 'y').sort().join(), 'x,y');
  t.is('…initiating in your only group violates nothing', G.exclusiveBreaches([ex], 'x').length, 0);
  t.ok('only the oath ordeal counts as sworn once', G.swornOrdeal([{ ordeal: 'oath' }]) && !G.swornOrdeal([{ ordeal: 'deed', oathSworn: true }]));
  const oathG = group({ strictures: ['oath'], members: [{ ref: 'a' }] });
  t.ok('an Oath group’s oath is due at the first initiation with it, once', G.oathDue(oathG, 'a', []) && !G.oathDue(oathG, 'a', [{ groupId: 'g1', oathSworn: true }]));
  t.ok('…or already ticked on the record', !G.oathDue(group({ strictures: ['oath'], members: [{ ref: 'a', oath: true }] }), 'a', []));
  t.ok('a group without the stricture asks for none', !G.oathDue(group(), 'a', []));
  t.is('Sacrifice: the award is 1 less, never below 0', `${G.sacrificed(5)}/${G.sacrificed(0)}`, '4/0');
  t.ok('…and is found through membership', !!G.sacrificeGroup([group({ strictures: ['sacrifice'], members: [{ ref: 'a' }] })], 'a')
    && !G.sacrificeGroup([group({ strictures: ['sacrifice'] })], 'a'));

  /* ── Source-level: the wiring ──────────────────────────────────────────────── */
  const ui = src('scripts/SR3EMagicGroups.js'), init = src('scripts/SR3EInitiation.js'), main = src('scripts/sr3e.js');
  const sheet = src('scripts/sheets/SR3EActorSheet.js'), models = src('scripts/data/ActorDataModels.js');
  t.ok('the groups are one world setting, registered', /register\('The2ndChumming3e', 'magicGroups'/.test(main));
  t.ok('…edited by a GM-only window in the GM tools', /Only the GM edits magical groups/.test(ui) && /SR3EMagicGroups\.open\(\),\s+true/.test(main));
  t.ok('…and both the window and the sheets refresh when it changes', /The2ndChumming3e\.magicGroups'\) return;\s*SR3EMagicGroups\.refresh\(\)/.test(main));
  t.ok('saving Edit keeps members the checkbox list cannot show', /members: \[\.\.\.hidden, /.test(ui));
  t.ok('dialogs wire through the render option, never a global hook', !/renderDialogV2/.test(ui) && /render: \(_e, d\)/.test(ui));
  t.ok('nothing rolls the outcome: Admit/Refused and Link/No link are the GM’s buttons',
    /label: 'Admit'/.test(ui) && /label: 'Refused'/.test(ui) && /label: 'Link established'/.test(ui) && /label: 'No link this month'/.test(ui));
  t.ok('charges are written with a ledger line and an undo', /ledgerReason: reason, ledgerRevert: \{ actor: was \}/.test(ui));
  t.ok('leaving a sworn group offers the Magic loss check, rolled only on the player’s click',
    /sr-group-magicloss-btn/.test(ui) && /sr-group-magicloss-btn/.test(main) && /MagicLoss\.lost\(roll\.total, magic\)/.test(main));
  t.ok('…gated to the deciding user and one-shot', /_claimBtn\(btn, mid, 'grouploss', i\)/.test(main) && /_isDecider\(p\)\) return _denyBtn\(btn, 'Only this character\\'s player/.test(main));
  t.ok('a failed breach test writes nothing', /needed && r\.breachTest === 'fail'\) \{[\s\S]*?return;\n    \}/.test(init));
  t.ok('an unlinked group cannot be picked for the discount', /\? '' : ' — no link'\}`, !g\.linked\)/.test(init));
  t.ok('a lost point offers the Geasa breach when no geas is taken', /!result\.take && result\.breach/.test(init));
  t.ok('Award Karma and Session Rewards both pre-tick Sacrifice and record a kept point',
    /id="karma-sacrifice" checked/.test(sheet) && /data-sacrifice-id="\$\{a\.id\}" checked/.test(main)
    && /recordBreach\(actor, sac\.id, 'sacrifice'/.test(sheet) && /recordBreach\(actor, sac\.id, 'sacrifice'/.test(main));
  t.is('breaches are on both character and NPC', (models.match(/strictureBreaches: strictureBreachesField\(\)/g) ?? []).length, 2);
  t.ok('the initiation record keeps the group and the sworn oath', /groupId:\s+new StringField/.test(models) && /oathSworn: new BooleanField/.test(models));
}
