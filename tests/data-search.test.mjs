/**
 * 🔎 Data search — the Search Test, Matrix pp.129-131 (TODO 441).
 *
 * The rules (`scripts/data/data-search.mjs`), the card and the two buttons with Foundry stubbed, and
 * source-level invariants for the window and the wiring, which need a live client (LIVE-CHECKS.md §247).
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame, makeActor, useScriptedRolls } from './helpers/foundry.mjs';
installGlobals();
globalThis.foundry.utils.escapeHTML ??= s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
globalThis.CONST.CHAT_MESSAGE_STYLES.OTHER ??= 0;
const { DataSearch, TYPES, DATABASES } = await import('../scripts/data/data-search.mjs');
const { SR3EDataSearch } = await import('../scripts/SR3EDataSearch.js');

export const name = 'data-search';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  /* ── The Search Test Table · p.131 ─────────────────────────────────────────────── */
  t.eq('simple: TN 4, 1D6 hours, free', [TYPES.simple.tn, TYPES.simple.dice, TYPES.simple.unit, TYPES.simple.perHour], [4, 1, 'hours', 0]);
  t.eq('standard: TN 5, 2D6 hours, 10 an hour', [TYPES.standard.tn, TYPES.standard.dice, TYPES.standard.unit, TYPES.standard.perHour], [5, 2, 'hours', 10]);
  t.eq('detailed: TN 8, 1D6 ÷ 2 days, 25 an hour', [TYPES.detailed.tn, TYPES.detailed.dice, TYPES.detailed.divisor, TYPES.detailed.unit, TYPES.detailed.perHour], [8, 1, 2, 'days', 25]);
  t.eq('the eleven sample databases and their modifiers', DATABASES.map(d => d.mod), [-1, 1, 3, 0, -1, 2, 1, 2, 0, -1, 1]);
  t.eq('knowledge skill 2 / 3 / 5 / 6', [2, 3, 5, 6].map(r => DataSearch.knowledgeMod(r)), [0, -1, -1, -2]);
  t.eq('searches at once: half Intelligence, rounded up', [5, 6, 0].map(i => DataSearch.maxSearches(i)), [3, 3, 0]);

  const tn = o => DataSearch.targetNumber({ type: 'standard', ...o }).tn;
  t.is('a plain standard search', tn({}), 5);
  t.is('low profile +2', tn({ lowProfile: true }), 7);
  t.is('three searches at once +2', tn({ searches: 3 }), 7);
  t.is('terminal mode +2, cold ASIST +1, Init +4D6 −1', tn({ terminal: true, coldAsist: true, fastInit: true }), 7);
  t.is('general: contact −2, Etiquette −1', tn({ contact: true, etiquette: true }), 2);
  t.is('one grid +0', tn({ grids: 1 }), 5);
  t.is('two grids +2 (+1 per grid)', tn({ grids: 2 }), 7);
  t.is('specific: database modifier and browse', tn({ area: 'specific', dbMod: 3, browse: true }), 7);
  t.is('…the general-area rows do not apply to it', tn({ area: 'specific', contact: true, etiquette: true, grids: 3 }), 5);
  t.is('…nor the specific rows to a general search', tn({ dbMod: 3, browse: true }), 5);
  t.is('frame help is taken off, wounds and standing penalties added', tn({ frameHelp: 3, wounds: 2, standing: 1 }), 5);
  t.is('never below 2', tn({ type: 'simple', frameHelp: 9 }), 2);
  t.eq('the breakdown names each modifier', DataSearch.targetNumber({ lowProfile: true, knowledge: 6 }).parts,
    [{ label: 'knowledge skill', mod: -2 }, { label: 'low profile', mod: 2 }]);

  t.eq('time multipliers: none, RI ≤1, terminal, Tortoise', [{}, { lowResponse: true }, { terminal: true }, { tortoise: true }].map(o => DataSearch.timeMultiplier(o)), [1, 2, 2, 3]);
  t.is('…they do not stack', DataSearch.timeMultiplier({ lowResponse: true, terminal: true, tortoise: true }), 3);
  t.is('detailed: a 3 on 1D6 is a day and a half', DataSearch.baseTime('detailed', 3), 1.5);
  t.is('…and the multiplier applies', DataSearch.baseTime('standard', 7, 2), 14);
  t.eq('successes past the first', [0, 1, 4].map(s => DataSearch.extraSuccesses(s)), [0, 0, 3]);
  t.is('3 extra successes on time divide it by 3', DataSearch.reducedTime(12, 3), 4);
  t.eq('splits at 4 successes: none, 2 or 3 on time; each success counts once', DataSearch.splits(4, 12),
    [{ spent: 0, time: 12, level: 4 }, { spent: 2, time: 6, level: 2 }, { spent: 3, time: 4, level: 1 }]);
  t.is('a day is 24 hours', DataSearch.hours(1.5, 'days'), 36);
  t.is('time text', DataSearch.timeText(1.5, 'days'), '1.5 days (36 hours)');
  t.is('fees are hourly on a general search', DataSearch.cost('standard', 'general', 7), 70);
  t.is('…detailed days are charged by the hour', DataSearch.cost('detailed', 'general', 1.5), 900);
  t.is('…never on a specific one', DataSearch.cost('detailed', 'specific', 3), 0);
  t.eq('Wrong Party dice: 1 specific, 3 general, +2 data haven', [DataSearch.wrongPartyDice('specific'), DataSearch.wrongPartyDice('general'), DataSearch.wrongPartyDice('general', true)], [1, 3, 5]);
  t.eq('…TN 6, 10 at a low profile', [DataSearch.wrongPartyTN(false), DataSearch.wrongPartyTN(true)], [6, 10]);

  /* ── The card ─────────────────────────────────────────────────────────────────── */
  const posted = [];
  globalThis.ChatMessage = { create: async m => { posted.push(m); return m; }, getSpeaker: () => ({}) };
  installGame();
  game.users = Object.assign([{ id: 'gm', isGM: true }, { id: 'p2', isGM: false }], { activeGM: { isSelf: true } });
  game.user = { id: 'p2', isGM: false };
  const hits = n => ({ successes: n, ones: 0, dice: Array.from({ length: n }, () => ({ total: 6, success: true })) });
  const ctx = (o = {}) => ({ actorId: 'r1', name: 'Twitch', subject: 'Mr. Kim\'s "club"', type: 'standard', area: 'general',
    database: '', dice: 6, spec: 'Search Operations', tn: 5, parts: [], lowProfile: false, multiplier: 1,
    searches: 1, maxSearches: 3, private: false, ...o });

  useScriptedRolls([9]);
  await SR3EDataSearch.rolled(ctx(), hits(3));
  let c = posted.at(-1).content;
  t.ok('base time and its dice', /2D6 hours = <strong>9 hours<\/strong>/.test(c));
  t.ok('both splits with their fees: 9 h = 90¥, 4.5 h = 45¥', /9 hours, fees 90¥/.test(c) && /4\.5 hours, fees 45¥/.test(c));
  t.ok('…and a pay button, with the Wrong Party button', /sr-search-pay-btn/.test(c) && /sr-wrongparty-btn/.test(c));
  t.ok('…3D6 vs TN 6 for a general search', /3D6 vs TN 6/.test(c));
  t.ok('the subject is escaped in the payload attribute', !/data-payload='[^']*'[^']*'\s*>/.test(c) && /&quot;club|\\&quot;club/.test(c));
  t.ok('a public card is not whispered', !('whisper' in posted.at(-1)));
  useScriptedRolls([9]);
  await SR3EDataSearch.rolled(ctx({ haven: true, lowProfile: true }), hits(1));
  t.ok('through a data haven at a low profile: 5D6 vs TN 10', /5D6 vs TN 10/.test(posted.at(-1).content));

  useScriptedRolls([4]);
  await SR3EDataSearch.rolled(ctx({ private: true }), hits(2));
  c = posted.at(-1).content;
  t.ok('one extra success saves no time', /saves nothing/.test(c));
  t.eq('private: the GMs and the searcher', posted.at(-1).whisper, ['gm', 'p2']);

  useScriptedRolls([4]);
  await SR3EDataSearch.rolled(ctx({ type: 'simple' }), hits(1));
  t.ok('a simple search is free: no pay button', !/sr-search-pay-btn/.test(posted.at(-1).content));
  useScriptedRolls([4]);
  await SR3EDataSearch.rolled(ctx({ area: 'specific', database: 'NewsNet Morgue' }), hits(0));
  c = posted.at(-1).content;
  t.ok('a specific search has no hourly fee and no pay button', !/sr-search-pay-btn/.test(c) && /No hourly fees/.test(c));
  t.ok('…and no successes is nothing', /Nothing\./.test(c));

  /* ── The roll ─────────────────────────────────────────────────────────────────── */
  const calls = [];
  const runner = makeActor({ id: 'r1', name: 'Twitch', attributes: { intelligence: 5 }, system: { nuyen: 50 } });
  installGame({ actors: [runner], sr3e: { SR3EActor: { rollThen: async (...a) => { calls.push(a); } } } });
  await SR3EDataSearch.roll(runner, { type: 'detailed', area: 'general', dice: 7, spec: '', searches: 2, tortoise: true });
  t.is('detailed with a second search: TN 9', calls.at(-1)[2], 9);
  t.is('…with the dice entered', calls.at(-1)[1], 7);
  t.is('…through the data search follow-up', calls.at(-1)[3].followUp.kind, 'dataSearch');
  t.is('…carrying the Tortoise multiplier', calls.at(-1)[3].followUp.ctx.multiplier, 3);
  const before = calls.length;
  await SR3EDataSearch.roll(runner, { type: 'simple', area: 'general', dice: null });
  t.is('no dice, no roll', calls.length, before);

  /* ── Source-level invariants ──────────────────────────────────────────────────── */
  const tool  = read('scripts/SR3EDataSearch.js');
  const sr3e  = read('scripts/sr3e.js');
  const actor = read('scripts/documents/SR3EActor.js');
  const sheet = read('scripts/sheets/SR3EActorSheet.js');
  t.ok('the window is wired through DialogV2.wait\'s render option', /render: \(_event, dialog\) => wireDialog\(dialog, dialog\.element\)/.test(tool) && !/renderDialogV2/.test(tool));
  t.ok('native DOM only', !/\$\(|jQuery|\.val\(|\.on\(/.test(tool));
  t.ok('registered, and the follow-up is known', /game\.sr3e = \{[^}]*\bSR3EDataSearch\b/.test(sr3e) && /dataSearch: *\['SR3EDataSearch', 'rolled'\]/.test(actor));
  t.ok('the sheet button sits on the Matrix tab of BOTH rulesets', (sheet.match(/\$\{this\._dataSearchButton\(\)\}/g) ?? []).length === 2 && /dataSearch:\s+SR3EActorSheet\._onDataSearch/.test(sheet));
  t.ok('💴 is permission-gated to the owner', /if \(!_mine\(p\)\) return _denyBtn\(btn, 'Only this character\\'s owner \(or the GM\) pays these fees/.test(sr3e));
  t.ok('…one-shot: the local guard and the claim on the message', /_checkBtn\(btn, mid, 'searchPay', i\)/.test(sr3e) && /_claimBtn\(btn, mid, 'searchPay', i\)/.test(sr3e) && /_markActed\(mid, 'searchPay', 'fees paid'\)\)\?\.already/.test(sr3e));
  t.ok('the Wrong Party button is the Companion one, GM-only', /SR3EContactRules\.wrongPartyButton/.test(tool) && /\['\.sr-wrongparty-btn', 'wrongparty'/.test(sr3e));
  t.ok('nuyen is written only by 💴, after the claim', (tool.match(/\.update\(/g) ?? []).length === 1 && tool.indexOf('await claim()') < tool.indexOf('.update('));
  t.ok('…with a ledger reason', /ledgerReason: `Data search fees/.test(tool));
  t.ok('legwork\'s core-book Matrix search is untouched', /MATRIX\]: *\{ label: 'Search the Matrix/.test(read('scripts/data/legwork.mjs')));
}
