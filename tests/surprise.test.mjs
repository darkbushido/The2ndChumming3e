/**
 * Who is surprised by whom · TODO 440, SR3 p.109.
 *
 * ⚠ Fixtures are chosen so the wrong readings differ: the book's own ambush has a tie (Virgil 4, Goon A 4 — neither can act against
 * the other), a goon who can act against one runner only, and one with no successes at all. Calls go through the exported object so
 * the mutants can bite.
 */
import { readSource } from './helpers/source.mjs';
import { Surprise } from '../scripts/data/surprise.mjs';

export const name = 'surprise';
const read = rel => readSource(rel);

/** The book's example: Tess 3, Virgil 4, Winger 5 against goons with 4, 2 and 0. */
function ambush(round = 2) {
  let rec = null;
  for (const [cid, successes, side] of [['tess', 3, 'A'], ['virgil', 4, 'A'], ['winger', 5, 'A'], ['goonA', 4, 'B'], ['goonB', 2, 'B'], ['goonC', 0, 'B']]) {
    rec = Surprise.roll(rec, round, { cid, successes, side });
  }
  return rec;
}
const blocked = (rec, a, b) => !!Surprise.blocksAction(rec, a, b);

export async function run(t) {
  const rec = ambush();

  /* ── The book's example, both ways round ─────────────────────────────────────────────────────── */
  t.eq('Tess acts against goons B and C, not A', ['goonA', 'goonB', 'goonC'].map(g => blocked(rec, 'tess', g)), [true, false, false]);
  t.eq('Virgil ties Goon A, so he cannot act against him either', ['goonA', 'goonB', 'goonC'].map(g => blocked(rec, 'virgil', g)), [true, false, false]);
  t.eq('Winger can act against everybody', ['goonA', 'goonB', 'goonC'].map(g => blocked(rec, 'winger', g)), [false, false, false]);
  t.eq('Goon A can only act against Tess', ['tess', 'virgil', 'winger'].map(r => blocked(rec, 'goonA', r)), [false, true, true]);
  t.eq('Goons B and C can act against none of them', ['goonB', 'goonC'].map(g => ['tess', 'virgil', 'winger'].every(r => blocked(rec, g, r))), [true, true]);
  t.eq('Goon C is completely surprised, and may not even act against a bystander', Surprise.blocksAction(rec, 'goonC', 'bystander'), { complete: true });
  t.is('Goon A, who beat Tess, is not completely surprised and may act against a bystander', Surprise.blocksAction(rec, 'goonA', 'bystander'), null);
  t.eq('nobody is surprised by their own side', Surprise.status(rec, 'goonA').by, ['virgil', 'winger']);
  const tie = Surprise.roll(Surprise.roll(null, 1, { cid: 'a', successes: 2, side: 'A' }), 1, { cid: 'b', successes: 2, side: 'B' });
  t.eq('a tie: neither acts against the other, and neither is COMPLETELY surprised (p.109 says "rolled more")',
    ['a', 'b'].map(c => [Surprise.status(tie, c).by.length, Surprise.status(tie, c).complete]), [[1, false], [1, false]]);

  /* ── Only Combat Pool against the surpriser ──────────────────────────────────────────────────── */
  t.ok('Goon B may not use Combat Pool against Tess', !!Surprise.blocksDefence(rec, 'goonB', 'tess'));
  t.is('Tess may use it against Goon B, whom she beat', Surprise.blocksDefence(rec, 'tess', 'goonB'), null);
  t.is('a completely surprised goon may still defend against someone who did not test', Surprise.blocksDefence(rec, 'goonC', 'bystander'), null);

  /* ── Who has not rolled, or is on no side, is not compared ───────────────────────────────────── */
  t.is('one side alone surprises nobody', Surprise.blocksAction(Surprise.roll(null, 1, { cid: 'a', successes: 0, side: 'A' }), 'a', 'b'), null);
  const neutral = Surprise.roll(rec, 2, { cid: 'medic', successes: 0, side: '' });
  t.eq('a bystander on no side is surprised by nobody and surprises nobody', [Surprise.status(neutral, 'medic').active, Surprise.status(neutral, 'tess').by], [false, ['goonA']]);
  t.eq('sides start from the token: friendly, hostile, neutral, secret; no token: by owner',
    [1, -1, 0, -2].map(d => Surprise.defaultSide(d)).concat(Surprise.defaultSide(undefined, true), Surprise.defaultSide(undefined, false)), ['A', 'B', '', '', 'A', 'B']);

  /* ── When it ends ─────────────────────────────────────────────────────────────────────────────── */
  const after = Surprise.actionOver(rec, 2, 'goonB');
  t.eq('once Goon B has had that action, nothing is warned for him, but the result is kept', [blocked(after, 'goonB', 'tess'), Surprise.blocksDefence(after, 'goonB', 'tess'),
    Surprise.status(after, 'goonB').by.length], [false, null, 3]);
  t.ok('…and the others are still surprised', blocked(after, 'goonC', 'tess'));
  t.is('ending the turn of someone who is not surprised writes nothing', Surprise.actionOver(rec, 2, 'winger'), null);
  t.eq('the next Combat Turn starts clean', Surprise.current(rec, 3), { round: 3, people: [] });
  t.ok('a test before Begin Encounter (round 0) counts for the first Combat Turn', Surprise.current(ambush(0), 1).people.length === 6);
  t.eq('a new roll replaces the old one and keeps the side the GM set', Surprise.person(Surprise.roll(after, 2, { cid: 'goonB', successes: 6, side: 'A' }), 'goonB'),
    { cid: 'goonB', successes: 6, side: 'B', by: null, complete: false, done: false });

  /* ── The GM's hand ────────────────────────────────────────────────────────────────────────────── */
  const set = Surprise.fromRows(2, [
    { cid: 'tess', side: 'A', successes: '0', hand: true, by: ['goonA', 'tess', 'gone'], complete: false },
    { cid: 'goonA', side: 'B', successes: 5, hand: false, by: [], complete: true },
    { cid: 'idle', side: 'B', successes: '', hand: false, by: [] },
  ]);
  t.eq('a row left empty is dropped; a hand-set list keeps only rows shown, never itself', set.people.map(p => [p.cid, p.successes, p.by, p.complete]),
    [['tess', 0, ['goonA'], false], ['goonA', 5, null, false]]);
  const unrolled = Surprise.fromRows(2, [{ cid: 'tess', side: 'A', successes: '', hand: true, by: ['goonA'] }, { cid: 'goonA', side: 'B', successes: '', hand: false, by: [] },
    { cid: 'blank', side: 'A', successes: '', hand: true, by: [] }]);
  t.eq('an ambush set by hand, nobody having rolled, is kept', unrolled.people.map(p => [p.cid, p.successes, p.by]), [['tess', null, ['goonA']]]);
  t.ok('…and warned about', blocked(unrolled, 'tess', 'goonA') && !!Surprise.blocksDefence(unrolled, 'tess', 'goonA'));
  t.ok('the hand-set result wins over the successes (0 would be complete surprise)', blocked(set, 'tess', 'goonA') && !blocked(set, 'tess', 'bystander'));
  t.eq('clearing leaves nothing', Surprise.fromRows(2, []), { round: 2, people: [] });

  /* ── Which combatant an actor is (unlinked tokens, TODO 260) ─────────────────────────────────── */
  const rows = [{ cid: 'c1', actorId: 'goon', tokenId: 't1', linked: false }, { cid: 'c2', actorId: 'goon', tokenId: 't2', linked: false }, { cid: 'c3', actorId: 'pc', tokenId: 't3', linked: true }];
  t.eq('an unlinked token is matched by its token; the sidebar actor takes neither; a linked PC by its id',
    [Surprise.combatantFor(rows, { id: 'goon', tokenId: 't2', isToken: true }), Surprise.combatantFor(rows, { id: 'goon' }), Surprise.combatantFor(rows, { id: 'pc' })], ['c2', null, 'c3']);

  /* ── What is said ─────────────────────────────────────────────────────────────────────────────── */
  t.ok('the warnings cite the book and the page', [Surprise.actionText('Goon', 'Tess', { complete: false }), Surprise.actionText('Goon', 'Tess', { complete: true }),
    Surprise.defenceText('Goon', 'Tess', { complete: false })].every(s => /\(SR3 p\.109\)/.test(s)));
  t.eq('a hidden surpriser is not named', Surprise.describe(rec, 'goonA', c => (c === 'winger' ? null : c)), 'surprised by virgil, someone unseen');

  /* ── Wiring ──────────────────────────────────────────────────────────────────────────────────── */
  const ef = read('scripts/SR3EEdgesFlaws.js'), actor = read('scripts/documents/SR3EActor.js'), item = read('scripts/documents/SR3EItem.js');
  const table = read('scripts/SR3ESurprise.js'), main = read('scripts/sr3e.js'), combat = read('scripts/documents/SR3ECombat.js'), query = read('scripts/SR3EQuery.js');
  t.ok('the ⚡ Surprise Test hands its final successes on', /followUp: game\.sr3e\.SR3ESurprise\?\.followUp\(actor\)/.test(ef)
    && /surpriseRecord:\s+\['SR3ESurprise', 'rolled'\]/.test(actor) && /game\.sr3e\.SR3ESurprise = SR3ESurprise;/.test(main));
  t.ok('a player\'s result is written by the GM, for an owner only; setting by hand is the GM\'s', /asGM\('sr3e\.surprise\.record'/.test(table)
    && /testUserPermission\(user, 'OWNER'\)/.test(table) && /get\(_requesterId\)\?\.isGM\) return/.test(table) && /SR3ESurprise\.registerQueries\(\);/.test(main));
  t.ok('the tracker marks the surprised and gives the GM the window', /SR3ESurprise\.decorateTracker\(game\.combat, el\)/.test(main) && /game\.user\.isGM && !el\.querySelector\('\.sr3e-surprise-btn'\)/.test(table)
    && /render: wireWindow/.test(table));
  t.ok('ending a turn ends that character\'s surprise', /SR3ESurprise\?\.actionOver\(this, this\.combatant\?\.id\)/.test(combat));
  t.ok('ranged attack: said when the target is picked, and on the Combat Pool screen', /SR3ESurprise\?\.warnAction\(actor, targetActor\);   \/\/ SR3 p\.109/.test(item) && /SR3ESurprise\.actionNote\(actor, targetActor\)\)/.test(item));
  t.ok('grenade, spell and vehicle weapon warn', /SR3ESurprise\.actionNote\(actor\)\)/.test(item) && /targetActors\.forEach\(t => game\.sr3e\.SR3ESurprise\?\.warnAction\(actor, t\)\)/.test(item)
    && /warnAction\(driver, targetActor\)/.test(item));
  t.ok('melee: both warnings travel to the boxing card', /surpriseNotes,/.test(item) && /ctx\.surpriseNotes \?\? \[\]/.test(actor));
  t.ok('dodge, rigger dodge, Full Defense dodge and both resistance cards warn the defender',
    /defenceNote\(defender, actorFrom\(opts\.attackerRef\)\)/.test(item) && /defenceNote\(rigger\.driver, actorFrom\(opts\.attackerRef\)\)/.test(item)
    && /defenceNote\(def, actorFrom\(ctx\.attackerActorId\)\)/.test(actor) && (actor.match(/defenceNote\(this, actorFrom\(payload\.attackerActorId\)\)/g) ?? []).length === 2
    && (actor.match(/attackerRef:\s+ctx\.attackerActorId \?\? null/g) ?? []).length === 2 && /rangeBandIdx, attackerRef \}\);/.test(query));
  t.ok('the card has no buttons to guard', !/<button/.test(table.slice(table.indexOf('static async postCard'), table.indexOf('static async actionOver'))));

  /* ── The GM's side of a result, with a stub table ─────────────────────────────────────────────── */
  const { SR3ESurprise } = await import('../scripts/SR3ESurprise.js');
  const flags = {};
  const cbt = (id, disposition) => ({ id, name: id, actorId: id, tokenId: `t-${id}`, hidden: false, token: { disposition, actorLink: true },
    actor: { id, type: 'npc', testUserPermission: u => u.id === id } });
  const list = [cbt('pc', 1), cbt('goon', -1)];
  const fight = { id: 'f', round: 1, combatants: Object.assign([...list], { get: id => list.find(c => c.id === id) }),
    getFlag: (_n, k) => flags[k], setFlag: async (_n, k, v) => { flags[k] = v; } };
  const users = { pc: { id: 'pc' }, goon: { id: 'goon' }, gm: { id: 'gm', isGM: true } };
  const saved = ['game', 'CONFIG', 'foundry', 'ChatMessage', 'CONST', 'ui'].map(k => [k, globalThis[k]]);
  const cards = [];
  globalThis.CONFIG = { queries: {} };
  globalThis.CONST = { CHAT_MESSAGE_STYLES: { OTHER: 0 } };
  globalThis.foundry = { utils: { escapeHTML: s => s } };
  globalThis.ChatMessage = { create: async data => { const m = { id: 'm1', ...data, update: async u => Object.assign(m, u) }; cards.push(m); return m; } };
  globalThis.game = { combat: fight, combats: { get: () => fight }, users: { get: id => users[id] }, actors: { get: id => list.find(c => c.id === id)?.actor },
    messages: { get: id => cards.find(c => c.id === id) },
    sr3e: { SR3EQuery: { once: (_r, fn) => fn(), assertActiveGM: () => {}, isPlayerCharacter: () => false } } };
  try {
    SR3ESurprise.registerQueries();
    const record = CONFIG.queries['sr3e.surprise.record'];
    t.is('another player cannot record a result for someone else', (await record({ combatId: 'f', ref: 'pc', successes: 5, _requesterId: 'goon' })).ok, false);
    await record({ combatId: 'f', ref: 'pc', successes: 3, _requesterId: 'pc' });
    await record({ combatId: 'f', ref: 'goon', successes: 1, _requesterId: 'gm' });
    t.eq('two results, sides from the tokens', flags.surprise.people.map(p => [p.cid, p.successes, p.side]), [['pc', 3, 'A'], ['goon', 1, 'B']]);
    t.eq('one card for the Combat Turn, rewritten', [cards.length, /completely surprised/.test(cards[0].content)], [1, true]);
    // A vehicle's gun is fired by its driver: he surprised the goon, so the goon's cards say so (found live 2026-12-28 — they said nothing).
    const goon = { ...list[1].actor, name: 'Goon' }, van = driverActorId => ({ id: 'van', name: 'Van', type: 'vehicle', system: { driverActorId } });
    list[0].actor.name = 'Runner';
    t.eq('shot by the driver who surprised him; by an empty van', [SR3ESurprise.defenceNote(goon, van('pc'))?.startsWith('Goon was surprised by Runner'), SR3ESurprise.defenceNote(goon, van(''))], [true, null]);
    t.is('a player cannot set surprise by hand', (await CONFIG.queries['sr3e.surprise.set']({ combatId: 'f', rows: [], _requesterId: 'pc' })).ok, false);
    await SR3ESurprise.actionOver(fight, 'goon');
    t.is('the goon\'s turn ending is saved', flags.surprise.people.find(p => p.cid === 'goon').done, true);
  } finally {
    for (const [k, v] of saved) globalThis[k] = v;
  }
}
