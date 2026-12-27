/**
 * Orthodox worms, Matrix pp.92-94 with Infect / Disinfect (pp.98-99) and the Glitch Table (p.82), TODO 441. The cases are
 * the pages' rules as worked numbers; then what the cards post (Foundry stubbed) and the wiring.
 */
import { readFileSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { OrthodoxWorms as W, TYPES } from '../scripts/data/orthodox-worms.mjs';
import { readSource } from './helpers/source.mjs';
installGlobals();
globalThis.foundry.utils.escapeHTML ??= s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
globalThis.CONST.CHAT_MESSAGE_STYLES.OTHER ??= 0;
const { SR3EOrthoWorms } = await import('../scripts/SR3EOrthoWorms.js');

export const name = 'orthodox-worms';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

export async function run(t) {
  /* ── The kinds ── */
  t.eq('the six kinds and their size multipliers (pp.93-94)', Object.fromEntries(Object.entries(TYPES).map(([k, v]) => [k, v.multiplier])),
    { crashworm: 2, dataworm: 3, deathworm: 2, spawnworm: 2, ringworm: 2, tapeworm: 2 });
  t.eq('a rating 4 dataworm is 48 Mp', W.size('dataworm', 4), 48);

  /* ── Planting, infection, cleaning (p.92) ── */
  t.eq('infesting a rating 5 program with a rating 4 worm: TN 6, 5 successes', W.infest(4, 5), { tn: 6, needed: 5 });
  t.eq('a file with no rating needs 1', W.infest(4, 0).needed, 1);
  t.eq('the TN never drops under 2', W.infest(12, 1).tn, 2);
  t.eq('the worm\'s dice against the MPCP', W.infection({ rating: 5, mpcp: 8 }), { dice: 5, tn: 8, needed: 1 });
  t.eq('Hardening 2 is beaten only by 3 successes', W.infection({ rating: 5, mpcp: 8, hardening: 2 }).needed, 3);
  t.eq('cleaning: program 6 + worm 4 − disinfect 3', W.removeTN({ programRating: 6, wormRating: 4, disinfect: 3 }), 7);
  t.eq('offline check is TN 4 (p.94)', W.VERIFY_TN, 4);

  /* ── What each does (pp.93-94) ── */
  t.eq('crashworm against the utility, crashguard added', W.effectTest('crashworm', { rating: 4, utilRating: 5, crashguard: 2 }), { dice: 4, tn: 7, who: 'worm' });
  t.eq('dataworm: the user\'s Sensor against 4 + rating', W.effectTest('dataworm', { rating: 3, sensor: 5 }), { dice: 5, tn: 7, who: 'user' });
  t.eq('spawnworm and tapeworm against the MPCP', [W.effectTest('spawnworm', { rating: 4, mpcp: 8 }).tn, W.effectTest('tapeworm', { rating: 4, mpcp: 6 }).tn], [8, 6]);
  t.eq('ringworm against the icon rating', W.effectTest('ringworm', { rating: 4, iconRating: 3 }).tn, 3);
  t.is('a deathworm has no test', W.effectTest('deathworm', { rating: 4 }), null);
  t.ok('a dataworm reports on a 1 only', W.reports(1) && !W.reports(2));
  t.eq('its report as an icon', W.reportIcon(4), { initiative: '4 + 3D6', evasion: 4 });
  t.eq('deathworm 5 is +2 (half, round down)', W.deathwormTN([{ type: 'deathworm', rating: 5 }]), 2);
  t.eq('two do not stack; other worms add nothing', W.deathwormTN([{ type: 'deathworm', rating: 4 }, { type: 'deathworm', rating: 6 }, { type: 'spawnworm', rating: 9 }]), 3);

  /* ── The Glitch Table (p.82) ── */
  t.eq('2 · 3-4 · 5-6 · 7-8 · 9-10 · 11+', [2, 4, 6, 8, 10, 11].map(n => W.glitch(n).key), ['minor', 'major', 'gpf', 'runtime', 'resource', 'system']);
  t.eq('a 13 is 6 boxes on the persona', W.glitch(13).boxes, 6);
  t.ok('5 and up crash the utility, 3 does not', W.glitch(5).crash && !W.glitch(3).crash);

  /* ── The spawnworm's meal (pp.93-94) ── */
  const progs = [{ id: 'a', name: 'Attack', rating: 6, crashguard: 3 }, { id: 'b', name: 'Armor', rating: 5 }, { id: 'c', name: 'Sleaze', rating: 9, crashed: true }];
  t.is('highest running, each less its crashguard', W.spawnTarget(progs).id, 'b');
  t.is('it stays on its program until that crashes', W.spawnTarget(progs, { target: 'a' }).id, 'a');
  const step = W.spawnDrain(progs[1], 3, {});
  t.eq('3 a Combat Turn: 5 → 2', [step.before, step.after, step.crashed], [5, 2, false]);
  const last = W.spawnDrain(progs[1], 3, step.lost);
  t.eq('then it crashes; the spare point is lost', [last.after, last.crashed, last.lost.b], [0, true, 5]);
  t.is('then the next', W.spawnTarget(progs, { lost: last.lost, target: 'b' }).id, 'a');

  /* ── The cards ── */
  const posted = [];
  globalThis.ChatMessage = { create: async m => { posted.push(m); return m; }, getSpeaker: () => ({}) };
  installGame();
  game.sr3e = { ...game.sr3e, SR3EQuery: { whisperGM: d => ChatMessage.create({ ...d, whisper: ['gm'] }) } };
  const ctx = o => ({ deckerActorId: 'd1', name: 'Twitch', type: 'spawnworm', rating: 4, tn: 8, needed: 2, private: false, ...o });
  await SR3EOrthoWorms.rolled(ctx({ mode: 'infect' }), { successes: 1 });
  t.ok('short of the Hardening: no record offered', !/sr-worm-record-btn/.test(posted.at(-1).content));
  await SR3EOrthoWorms.rolled(ctx({ mode: 'infect' }), { successes: 2 });
  t.ok('infected: the GM may record it', /sr-worm-record-btn/.test(posted.at(-1).content));
  t.eq('…on a whispered card', posted.at(-1).whisper, ['gm']);
  await SR3EOrthoWorms.rolled(ctx({ mode: 'plant' }), { successes: 2 });
  t.ok('planting names the added Mp, and is public when not asked private', /32 Mp/.test(posted.at(-1).content) && !posted.at(-1).whisper);
  await SR3EOrthoWorms.rolled(ctx({ mode: 'remove', from: 'mpcp', wormId: 'w1' }), { successes: 1 });
  t.ok('a cleaned MPCP offers to drop the record', /sr-worm-clear-btn/.test(posted.at(-1).content));

  const host = { name: 'Ares R&D', flags: { The2ndChumming3e: { orthoWorms: [{ id: 'h1', subsystem: 'files', type: 'tapeworm', rating: 5 }] } } };
  game.actors = { get: id => (id === 'h' ? host : null), [Symbol.iterator]: function* () {} };
  posted.length = 0;
  await SR3EOrthoWorms.afterSystemTest({ hostActorId: 'h', subsystem: 'files', deckerActorId: 'd1', deckerName: 'Twitch', worm: null }, false);
  t.ok('testing an infested subsystem offers the worm its try, won or lost', /sr-worm-infect-btn/.test(posted[0]?.content ?? ''));
  posted.length = 0;
  await SR3EOrthoWorms.afterSystemTest({ hostActorId: 'h', subsystem: 'slave', deckerActorId: 'd1', worm: { type: 'dataworm', rating: 3 } }, true);
  t.ok('a won Infect offers to record it on the host', /sr-worm-host-btn/.test(posted[0]?.content ?? ''));
  game.users = [{ id: 'gm', isGM: true }, { id: 'p2', isGM: false }];
  game.user = { id: 'p2', isGM: false };
  posted.length = 0;
  await SR3EOrthoWorms.rolled(ctx({ mode: 'check', private: true }), { successes: 1 });
  t.eq('a private card reaches the GM and the player who rolled it', posted[0].whisper, ['gm', 'p2']);

  /* ── The wiring ── */
  const sr3e = readSource('scripts/sr3e.js');
  for (const cls of ['record', 'infect', 'host', 'glitch', 'drain']) {
    t.ok(`sr-worm-${cls}-btn is GM-only`, new RegExp(`\\['sr-worm-${cls}-btn',\\s+\\(\\) => game\\.user\\.isGM`).test(sr3e));
  }
  for (const cls of ['glitch-apply', 'clear']) t.ok(`sr-worm-${cls}-btn is the decker's`, new RegExp(`\\['sr-worm-${cls}-btn',\\s+pl => _mineId\\(pl\\.deckerActorId\\)`).test(sr3e));
  const src = readSource('scripts/SR3EOrthoWorms.js');
  t.ok('the window is wired through render, on DialogV2.wait', /render: \(_event, dialog\) => wireDialog\(dialog, dialog\.element\)/.test(src) && !/renderDialogV2/.test(src));
  t.ok('Orthodox only', /if \(!orthodox\(\)\)/.test(src));
  t.ok('tests roll through rollThen with its follow-up', /rollThen\(actor, c\.dice, ctx\.tn/.test(src)
    && /orthoWorm:\s+\['SR3EOrthoWorms', 'rolled'\]/.test(read('scripts/documents/SR3EActor.js')));
  const actor = readSource('scripts/documents/SR3EActor.js');
  t.ok('the deathworm reaches the System Test, attack and resistance', /asistTN\.mod \+ wormTN/.test(actor)
    && /\+ OrthodoxWorms\.deathwormTN\(OrthodoxWorms\.of\(this\)\);\s+const tnFor/.test(actor) && /hardening \}\) \+ wormTN/.test(actor));
  t.ok('…and maneuvers', /deathwormTN/.test(readSource('scripts/SR3EOrthoCyber.js')));
  const win = readFileSync(new URL('../scripts/SR3EOrthoWorms.js', import.meta.url), 'utf8');
  const doc = readFileSync(new URL('../scripts/documents/SR3EActor.js', import.meta.url), 'utf8');
  t.ok('a player is never shown a recorded worm: not in the window, not in the System Test (Matrix p.92)',
    /const mine = gm \? W\.of\(actor\) : \[\]/.test(win) && /game\.user\.isGM \? 'Deathworm'/.test(doc));
}
