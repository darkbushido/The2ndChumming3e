/**
 * The karma / nuyen ledger · TODO 79.
 *
 * ⚠ **The design claim this suite exists to protect:** every entry is derived from the WRITE, in
 * `SR3EActor._preUpdate`, not from a call site. That is what makes "where did that 40 karma go?"
 * answerable — the Session Rewards tool, Award Karma, the Spend calculator, a healing bill and a
 * player typing in the box are all recorded by one piece of code. The source-level sweep at the
 * bottom is the part that cannot be written any other way: it walks every `system.karma` /
 * `system.nuyen` writer in `scripts/` and fails if one appeared that `_preUpdate` would not see.
 */
import { readSource } from './helpers/source.mjs';
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');
const { Ledger, MAX_ENTRIES } = await import('../scripts/data/ledger.mjs');

export const name = 'ledger';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  const L = Ledger;

  /* ── Entries are derived from what CHANGED ────────────────────────────────── */
  const before = { karma: 10, nuyen: 5000, karmaPool: 2 };
  t.eq('an award of 5 karma is one entry',
    L.diff(before, { karma: 15 }, { when: 1 }).map(e => [e.kind, e.delta, e.from, e.to]),
    [['karma', 5, 10, 15]]);
  t.eq('spending nuyen is negative', L.diff(before, { nuyen: 4500 }, { when: 1 }).map(e => e.delta), [-500]);
  t.is('two fields at once are two entries', L.diff(before, { karma: 15, nuyen: 4500 }).length, 2);
  t.is('the Karma Pool is tracked separately from Good Karma',
    L.diff(before, { karmaPool: 3 })[0].kind, 'pool');

  /* Total Karma has its own line (Karma audit, 2026-10-25): an award left Good Karma and Pool lines but
   * no record of the career total, and a GM's edit of it none at all. */
  t.eq('an award records Good Karma, Total Karma and the Pool, each on its own line',
    L.diff({ karma: 10, totalKarma: 40, karmaPool: 3 }, { karma: 19, totalKarma: 50, karmaPool: 4 }, { when: 1 })
      .map(e => [e.kind, e.delta]),
    [['karma', 9], ['total', 10], ['pool', 1]]);
  t.is('a hand edit of Total Karma alone is an entry',
    L.diff({ totalKarma: 40 }, { totalKarma: 45 })[0]?.kind, 'total');
  t.is('…labelled Total Karma', L.specForKind('total')?.label, 'Total Karma');
  t.ok('…and is not undoable as a purchase',
    !L.undoable(L.entry({ kind: 'total', delta: -5, revert: { actor: {} } })));

  /* Nuyen paid with a reversal (a teacher's fee, a group's dues) had none on its line, so the GM's ↺ was missing (found live 2026-12-25). */
  const fee = L.diff(before, { nuyen: 4000 }, { when: 1, revert: { actor: { 'system.nuyen': 5000, 'system.thesis': 'x' } } })[0];
  t.ok('nuyen spent alone carries its reversal and can be undone', L.undoable(fee));
  const both = L.diff({ karma: 10, nuyen: 20000 }, { karma: 7, nuyen: 19000 }, { reason: 'Joining', revert: { actor: { 'system.karma': 10, 'system.nuyen': 20000 } } });
  t.eq('Karma and nuyen paid together: one ↺, on the Karma line', both.map(x => [x.kind, L.undoable(x)]), [['karma', true], ['nuyen', false]]);
  t.eq('…which gives the nuyen back as the amount paid, not the old balance (2026-12-25)', L.revertPlan(both[0])?.actor, [{ path: 'system.nuyen', add: 1000 }]);
  t.ok('…and the sheet adds it to what is there now', readSource('scripts/sheets/SR3EActorSheet.js').includes('upd[a.path] = a.add ? (Number(foundry.utils.getProperty(actor, a.path)) || 0) + a.add : a.value;'));
  t.eq('…the refund is the amount, never the old balance as well', [L.revertPlan(fee)?.refund, L.revertPlan(fee)?.actor], [1000, [{ path: 'system.thesis', value: 'x' }]]);
  t.eq('Karma and nuyen spent together: one line carries it, not both',
    L.diff(before, { karma: 5, nuyen: 4000 }, { revert: { actor: {} } }).map(e => [e.kind, !!e.revert]), [['karma', true], ['nuyen', false]]);
  const undoSrc = readSource('scripts/sheets/SR3EActorSheet.js');
  t.ok('the ↺ refunds and marks the line\'s own kind', /upd\[`system\.\$\{kind\}`\] = \(actor\.system\[kind\] \?\? 0\) \+ plan\.refund;/.test(undoSrc) && /L\.find\(now, entry\.when, entry\.reason, kind\)/.test(undoSrc));

  /* Ledger.touched — has this kind been written since the ledger began (the migrations ask it). */
  t.ok('touched: a pool line means the Pool was written',
    L.touched({ ledger: [L.entry({ kind: 'pool', delta: -3 })] }, 'pool'));
  t.ok('…a Pool-spent line is not a write to the size', !L.touched({ ledger: [L.entry({ kind: 'poolSpent', delta: 1 })] }, 'pool'));
  t.ok('…and no ledger is untouched', !L.touched({}, 'pool'));

  // ⚠ Foundry re-sends unchanged fields on a form submit; logging those would bury the real ones.
  t.is('a write that changes nothing is NOT an entry', L.diff(before, { karma: 10 }).length, 0);
  t.is('…nor a field the update never mentions', L.diff(before, {}).length, 0);

  const reasoned = L.diff(before, { karma: 15 }, { reason: 'Session rewards', by: 'Gamemaster' })[0];
  t.eq('the reason and the author ride along', [reasoned.reason, reasoned.by], ['Session rewards', 'Gamemaster']);
  // ⚠ "Log an unexplained adjustment as an entry with an empty reason rather than blocking it."
  t.is('no reason still makes an entry', L.diff(before, { karma: 15 })[0].reason, '');

  /* ── Append, and the cap ──────────────────────────────────────────────────── */
  t.is('append adds', L.append([{ a: 1 }], [{ a: 2 }]).length, 2);
  t.is('…and never mutates what it was given', (() => { const a = [{ a: 1 }]; L.append(a, [{ a: 2 }]); return a.length; })(), 1);
  const many = Array.from({ length: MAX_ENTRIES + 10 }, (_, i) => ({ when: i }));
  const capped = L.append(many, [{ when: 9999 }]);
  t.is(`capped at ${MAX_ENTRIES}`, capped.length, MAX_ENTRIES);
  t.is('…trimmed OLDEST first, so the newest survives', capped.at(-1).when, 9999);

  /* ── Append-only for players ──────────────────────────────────────────────── */
  const cur = [L.entry({ kind: 'karma', delta: 5, reason: 'earned' })];
  t.ok('a player may append', L.reconcile(cur, [...cur, L.entry({ kind: 'karma', delta: 1 })]).ok);
  t.ok('…but not delete', !L.reconcile(cur, []).ok);
  // ⚠ Compared by CONTENT: a same-length array with an edited reason is a rewrite, and a
  //   length check alone would wave it straight through.
  t.ok('…and not rewrite the past, even at the same length',
    !L.reconcile(cur, [{ ...cur[0], reason: 'a gift' }]).ok);
  t.ok('a GM may do either — they are trusted (the ethos)', L.reconcile(cur, [], { isGM: true }).ok);

  /* ── Reading it back ──────────────────────────────────────────────────────── */
  const hist = [
    L.entry({ kind: 'karma', delta: 10, when: 100 }),
    L.entry({ kind: 'nuyen', delta: -500, when: 300 }),
    L.entry({ kind: 'karma', delta: -6, when: 200 }),
  ];
  t.eq('totals are per kind', [L.totals(hist).karma, L.totals(hist).nuyen], [4, -500]);
  t.eq('recent is newest first', L.recent(hist).map(e => e.when), [300, 200, 100]);
  t.eq('…and can be filtered to one kind', L.recent(hist, { kind: 'karma' }).map(e => e.when), [200, 100]);
  t.eq('the sign is never dropped', [L.formatDelta('karma', 5), L.formatDelta('karma', -5)], ['+5', '−5']);
  t.is('nuyen carries its symbol and separators', L.formatDelta('nuyen', -1500), '−¥1,500');

  /* ── recordLedger: the entry rides along in the SAME update ───────────────── */
  const actor = { system: { karma: 10, nuyen: 5000, karmaPool: 1, ledger: [] } };
  const changed = { 'system.karma': 20 };
  SR3EActor.recordLedger(actor, changed, { ledgerReason: 'Session rewards' }, { isGM: true, name: 'GM' });
  t.is('the update now carries the ledger', changed['system.ledger']?.length, 1);
  t.eq('…describing the change', [changed['system.ledger'][0].delta, changed['system.ledger'][0].reason],
    [10, 'Session rewards']);

  // ⚠ Without this guard every append would describe itself, for ever.
  const selfWrite = { 'system.ledger': [L.entry({ kind: 'karma', delta: 1 })] };
  SR3EActor.recordLedger({ system: { ledger: [] } }, selfWrite, {}, { isGM: true });
  t.is('a write to the ledger itself is not described', selfWrite['system.ledger'].length, 1);

  const nested = { system: { karma: 12 } };
  SR3EActor.recordLedger(actor, nested, {}, { isGM: false, name: 'Player2' });
  t.ok('the nested spelling is caught too', (nested.system.ledger ?? []).length === 1);
  t.is('…and names who did it', nested.system.ledger[0].by, 'Player2');

  const untouched = { 'system.notes': 'hi' };
  SR3EActor.recordLedger(actor, untouched, {}, { isGM: true });
  t.is('an unrelated update is left alone', untouched['system.ledger'], undefined);

  // A player trying to rewrite history has the write dropped, not the whole update.
  const rewrite = { 'system.ledger': [] };
  SR3EActor.recordLedger({ system: { ledger: cur } }, rewrite, {}, { isGM: false });
  t.is('a player\'s attempt to clear it is dropped', rewrite['system.ledger'], undefined);

  /* ── The wiring, source-level ─────────────────────────────────────────────── */
  const actorSrc = read('scripts/documents/SR3EActor.js');
  t.ok('_preUpdate records the ledger', /_preUpdate\(changed, options, user\)[\s\S]{0,900}SR3EActor\.recordLedger\(this, changed, options, user\)/.test(actorSrc));
  t.ok('both actor types store it',
    (read('scripts/data/ActorDataModels.js').match(/ledger:\s+new ArrayField/g) ?? []).length === 2);
  const sheetSrc = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the sheet shows it', /_ledgerTable\(this\.actor\)/.test(sheetSrc));

  /**
   * ⚠ **A CALL SITE IS NOT A WORKING FEATURE**, and this suite proved it the expensive way.
   * The assertion above passed while `_ledgerTable` was declared `static` — and a static is NOT
   * reachable through `this.`, so the Bio tab threw "this._ledgerTable is not a function" for any
   * character with a ledger entry, which is every character that has ever earned or spent karma.
   * The string was there; the feature was broken. (CLAUDE.md already says it in another context:
   * "auditing a function is not auditing a feature.")
   *
   * So this is a SHEET-WIDE ratchet rather than a fix for one method: nothing declared `static`
   * in a sheet may be called through `this`. It is precise — it only looks at names declared
   * static in that very file — so there are no false positives from inherited helpers.
   */
  const { readdirSync } = await import('node:fs');
  const sheetDir = new URL('../scripts/sheets/', import.meta.url);
  const mismatched = [];
  for (const file of readdirSync(sheetDir)) {
    if (!file.endsWith('.js')) continue;
    const src = readFileSync(new URL(file, sheetDir), 'utf8');
    const statics = new Set([...src.matchAll(/^\s*static\s+(?:async\s+)?([A-Za-z_$][\w$]*)\s*\(/gm)].map(m => m[1]));
    for (const n of statics) {
      if (new RegExp(`\\bthis\\.${n}\\s*\\(`).test(src)) mismatched.push(`${file}: this.${n}() but declared static`);
    }
  }
  t.is(`no sheet calls a static through \`this\`${mismatched.length ? ` — ${mismatched.join('; ')}` : ''}`,
    mismatched.length, 0);

  /**
   * ⚠ **THE RATCHET.** Every writer of karma or nuyen must go through `actor.update`, so that
   * `_preUpdate` sees it. A new flow that writes one of these fields some other way — a direct
   * document mutation, a GM-relayed `sr3e.actor.set` with a raw field — would spend a player's
   * karma with no record, and nothing else in the suite would notice.
   */
  const WRITERS = ['scripts/sr3e.js', 'scripts/sheets/SR3EActorSheet.js', 'scripts/SR3EHealing.js',
    'scripts/documents/SR3EActor.js', 'scripts/SR3EDrugs.js', 'scripts/SR3EStress.js'];
  const offenders = [];
  for (const f of WRITERS) {
    const src = read(f);
    for (const m of src.matchAll(/['"`]system\.(karma|nuyen|karmaPool|totalKarma)['"`]/g)) {
      // ⚠ A WINDOW, not the line. An `actor.update({ ... })` spans several lines, so a
      //   line-based check calls every continuation line an offender — which is noise, and noise
      //   in a ratchet is how a ratchet gets deleted.
      const before = src.slice(Math.max(0, m.index - 400), m.index);
      const NL = String.fromCharCode(10);
      const line   = src.slice(src.lastIndexOf(NL, m.index) + 1, src.indexOf(NL, m.index));
      const lastOpen  = Math.max(before.lastIndexOf('.update('), before.lastIndexOf('updates['),
                                 before.lastIndexOf('updates ='), before.lastIndexOf('setProperty('));
      const inComment = /\/\*(?![\s\S]*\*\/)/.test(before) || /^\s*(\*|\/\/)/.test(line);
      const isRead    = /\?\?|getProperty|TRACKED|===|!==/.test(line) && !/\.update\(/.test(line);
      const isField   = /_inlineField|name="system\.|data-field/.test(line);
      if (inComment || isRead || isField || lastOpen >= 0) continue;
      offenders.push(`${f}: ${line.trim().slice(0, 80)}`);
    }
  }
  t.is(`every karma/nuyen write goes through actor.update, so _preUpdate sees it${offenders.length ? ` — ${offenders.slice(0, 4).join(' | ')}` : ''}`,
    offenders.length, 0);

  // The known writers each explain themselves, so the "why" column is not blank where it could be full.
  t.ok('Session Rewards names itself', /ledgerReason: 'Session rewards'/.test(read('scripts/sr3e.js')));
  t.ok('Award Karma names itself', /ledgerReason: 'Karma award'/.test(read('scripts/sheets/SR3EActorSheet.js')));
  // 6 attribute/skill purchases, + a Power Point, a spell and a focus (2026-10-11), + the GM's ↺ refund line (TODO 212),
  // + the ↺ for an award (TODO 267), + bonding a stacked focus's purpose (TODO 427).
  t.is('every Spend-calculator purchase names what it bought',
    (read('scripts/sheets/SR3EActorSheet.js').match(/ledgerReason: `/g) ?? []).length
      + (read('scripts/SR3ESpellLearning.js').match(/ledgerReason: `/g) ?? []).length, 12);   // the spell purchase lives there (TODO 382)
  t.ok('a healing bill names the treatment', /ledgerReason: `Medical: /.test(read('scripts/SR3EHealing.js')));

  /* ── A copy does not inherit its source's history · TODO 193 ─────────────── */
  const copied = { system: { ledger: [L.entry({ kind: 'nuyen', delta: 100, when: 1 })] } };
  t.ok('a duplicate carrying entries starts fresh',
    L.inherited({ ...copied, _stats: { duplicateSource: 'Actor.abc' } }));
  t.ok('a compendium import keeps its history (how a character moves between worlds)',
    !L.inherited({ ...copied, _stats: { compendiumSource: 'Compendium.x.Actor.abc' } }));
  t.ok('a brand-new actor has nothing to clear', !L.inherited({ system: {} }));
  t.ok('a duplicate with an empty ledger needs no write', !L.inherited({ system: { ledger: [] }, _stats: { duplicateSource: 'Actor.abc' } }));
  t.ok('the preCreateActor hook clears an inherited ledger',
    /Ledger\.inherited\(_data\)\)\s*document\.updateSource\(\{\s*'system\.ledger':\s*\[\]/.test(read('scripts/sr3e.js')));
  // ⚠ TODO 197: a literal `initial: []` is ONE array shared by every document created without the
  // field, and Foundry commits an update into it in place — one character's ledger entry appeared on
  // every other character without one (Buzzz and Velvet, 2026-09-27). Every array default is a factory.
  const literal = ['scripts/data/ActorDataModels.js', 'scripts/data/ItemDataModels.js']
    .flatMap(f => [...read(f).matchAll(/initial:\s*(\[|\{)/g)].map(() => f));
  t.is(`no data-model field has a literal array/object default${literal.length ? ` — ${literal.join(', ')}` : ''}`, literal.length, 0);
  t.ok('the ledger default is a factory',
    /ledger:\s+new ArrayField\(new ObjectField\(\), \{ initial: \(\) => \[\] \}\)/.test(read('scripts/data/ActorDataModels.js')));
  t.ok('the GM copy verb clears the ledger (it deletes _stats, so the hook cannot see a copy)',
    /delete data\._stats;[\s\S]{0,300}data\.system\.ledger = \[\]/.test(read('scripts/SR3EQuery.js')));

  /* ── The 📒 Ledger tab and the GM's ✕ · TODO 153 ─────────────────────────── */
  const hist3 = [L.entry({ kind: 'karma', delta: 3, when: 10 }), L.entry({ kind: 'nuyen', delta: 50, when: 30 }),
                 L.entry({ kind: 'nuyen', delta: -5, when: 20 })];
  t.eq('rows are newest first and carry their STORED index', L.rows(hist3).map(r => r.idx), [1, 2, 0]);
  t.eq('…and the Bio view takes only the latest', L.rows(hist3, { limit: 2 }).map(r => r.idx), [1, 2]);
  t.eq('the ✕ removes exactly that entry', L.without(hist3, 2, hist3[2]).map(e => e.delta), [3, 50]);
  t.ok('…and returns a new array, leaving the old one alone', L.without(hist3, 2, hist3[2]) !== hist3 && hist3.length === 3);
  t.is('a stale click (the entry at that index changed) removes nothing', L.without(hist3, 2, hist3[0]), null);
  t.is('an index off the end removes nothing', L.without(hist3, 7, hist3[0]), null);

  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the sheet has a 📒 Ledger tab', /\['ledger',\s+'📒 Ledger'\]/.test(sheet) && /\$\{this\._tabLedger\(actor\)\}/.test(sheet));
  t.ok('the Bio tab shows only BIO_LEDGER_ROWS, between 5 and 10',
    (() => { const n = Number(sheet.match(/static BIO_LEDGER_ROWS = (\d+);/)?.[1]); return n >= 5 && n <= 10; })()
    && /limit: full \? null : SR3EActorSheet\.BIO_LEDGER_ROWS/.test(sheet));
  t.ok('…and links to the Ledger tab when there are more', /data-action="switchTab" data-tab="ledger"/.test(sheet));
  t.ok('the ✕ is drawn for the GM only, on the full view', /const gm = full && game\.user\.isGM;/.test(sheet));
  t.ok('…its handler refuses a player too', /_onDeleteLedgerEntry\(_event, target\) \{\s*if \(!game\.user\.isGM\) return;/.test(sheet));
  t.ok('…goes through Ledger.without, and asks first', /L\.without\(L\.of\(actor\.system\), idx, expected\)/.test(sheet)
    && /DialogV2\.confirm\(\{\s*window: \{ title: `Remove a ledger entry/.test(sheet));
  t.ok('…and writes only the ledger, never the totals',
    /await actor\.update\(\{ 'system\.ledger': next \}\);/.test(sheet));

  /* ── "Why" is never a dash ─────────────────────────────────────────────── */
  t.is('an entry with no reason reads "By hand"', L.why(L.entry({ kind: 'nuyen', delta: 5 })), 'By hand');
  t.is('…so does a blank one', L.why({ reason: '   ' }), 'By hand');
  t.is('a named reason is shown as it is', L.why({ reason: 'Session rewards' }), 'Session rewards');
  t.ok('the sheet shows L.why, never a dash, for the reason',
    /\$\{esc\(L\.why\(e\)\)\}/.test(sheet) && !/e\.reason \|\| '—'/.test(sheet) && /String\(L\.why\(e\)\)/.test(sheet));
}
