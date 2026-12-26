/**
 * Authoritative document CREATION must relay through the GM.
 *
 * `Actor.create` requires the **`ACTOR_CREATE`** permission, which the base Player role does
 * not have. A sheet that calls it directly therefore works for the GM, throws for everyone
 * else, and — because the button is rendered unconditionally — looks like a broken feature
 * rather than a permission problem.
 *
 * That is exactly what TODO 71 was, reported from play 2026-08-30: the Vehicles tab's
 * "+ Create & Assign" button opened its dialog, took the player's choice, and then died on
 * `Actor.implementation.create(data)`. It was the last authoritative write in the system still
 * running on the clicking client; every other one relays through `SR3EQuery.asGM` precisely
 * because a player's client may not have permission — pools, damage, card state, Essence.
 *
 * ⚠ **Ownership is the half that gets forgotten**, and it fails differently: creation succeeds,
 * the vehicle appears on the player's sheet, and then refuses to roll because they do not own
 * it. That reads as a *second* bug. `sr3e.actor.create` grants the requester OWNER, and this
 * file asserts it, because nothing else would notice its removal.
 *
 * ⚠ **SOURCE-LEVEL TEST, deliberately.** Reproducing this behaviourally needs a live world, two
 * connected clients and a non-GM user — the defect is a shape in the source, so the source is
 * what is checked. Same reasoning as `explosion-carry.test.mjs` and `pool-spend.test.mjs`.
 */
import fs from 'node:fs';
import { readSource } from './helpers/source.mjs';

export const name = 'gm-writes';

const read = (rel) =>
  fs.readFileSync(new URL(`../scripts/${rel}`, import.meta.url), 'utf8');

const SHEETS = ['sheets/SR3EActorSheet.js', 'sheets/SR3EVehicleSheet.js'];
const QUERY  = read('SR3EQuery.js');

export async function run(t) {

  /* ── No sheet may create an Actor on the clicking client ────────────────────────────── */

  for (const rel of SHEETS) {
    const src = read(rel);
    // `Actor.create(` or `Actor.implementation.create(` — the two spellings that reach the
    // permission-gated path. `createEmbeddedDocuments` is NOT this: embedded items on an actor
    // the user already owns need no world-level create permission.
    const hits = [...src.matchAll(/\bActor(?:\.implementation)?\.create\s*\(/g)];
    t.is(`${rel} never calls Actor.create directly`, hits.length, 0);
  }

  /* ── The verbs exist, and are GM-gated ──────────────────────────────────────────────── */

  for (const verb of ['sr3e.actor.create', 'sr3e.vehicle.link']) {
    t.ok(`${verb} is registered`, QUERY.includes(`CONFIG.queries['${verb}']`));
  }

  /* Slice each handler from its registration to the next one, so the assertions below cannot
   * be satisfied by some other handler's body. */
  const handlerBody = (verb) => {
    const i = QUERY.indexOf(`CONFIG.queries['${verb}']`);
    if (i < 0) return '';
    const next = QUERY.indexOf('CONFIG.queries[', i + 1);
    return QUERY.slice(i, next < 0 ? QUERY.length : next);
  };

  const create = handlerBody('sr3e.actor.create');
  const link   = handlerBody('sr3e.vehicle.link');

  /* ⚠ `assertActiveGM()` is what makes relaying meaningful. Without it the handler runs
   * wherever it was invoked and the permission problem is exactly where it started — the
   * registration is on every client; only this call decides who may execute. */
  t.ok('actor.create asserts it is the active GM', /assertActiveGM\(\)/.test(create));
  t.ok('vehicle.link asserts it is the active GM',   /assertActiveGM\(\)/.test(link));

  /* ⚠ `once(rid, …)` deduplicates a retried query. Creation is the one verb where a duplicate
   * is not idempotent — it would leave a second vehicle behind. */
  t.ok('actor.create is wrapped in once()', /SR3EQuery\.once\(\s*rid/.test(create));
  t.ok('vehicle.link is wrapped in once()',   /SR3EQuery\.once\(\s*lrid|SR3EQuery\.once\(\s*rid/.test(link));

  /* ── Ownership: the silent half ──────────────────────────────────────────────────────── */

  /* ⚠ Without this the vehicle is created, shows on the player's sheet, and cannot be rolled.
   * Nothing else in the suite would notice if it were dropped. */
  t.ok('actor.create grants the requester OWNER',
    /_requesterId/.test(create) && /DOCUMENT_OWNERSHIP_LEVELS\.OWNER/.test(create));
  t.ok('vehicle.link grants the requester OWNER too',
    /_requesterId/.test(link) && /DOCUMENT_OWNERSHIP_LEVELS\.OWNER/.test(link));

  /* ── The sheet actually uses them ────────────────────────────────────────────────────── */

  /* ⚠ Both "deploy template" buttons had the identical bug and neither was reported — a
   * template is usually GM-owned, so a player rarely reaches one. They were found the moment
   * this file existed, which is the argument for a source-level invariant over a bug report. */
  for (const rel of SHEETS) {
    t.ok(`${rel}'s template deploy relays through the GM`,
      /asGM\(\s*'sr3e\.actor\.create',\s*\{\s*\n?\s*fromActorId/.test(read(rel)));
  }

  const sheet = read('sheets/SR3EActorSheet.js');
  t.ok('the sheet asks the GM to create',
    /asGM\(\s*'sr3e\.actor\.create'/.test(sheet));
  t.ok('…and to link',
    /asGM\(\s*'sr3e\.vehicle\.link'/.test(sheet));

  /* ⚠ Linking an EXISTING vehicle is the option that was missing entirely, not a nicety: the
   * link lives on the vehicle (`system.driverActorId`), so without it a GM who had already
   * built a vehicle could only assign it from the vehicle's own sheet. That is why the feature
   * read as broken rather than inverted, and why a fix that only relayed `create` through the
   * GM would still not have solved the reported case. */
  t.ok('the dialog offers existing world vehicles',
    /Link an existing vehicle/.test(sheet));

  /* ⚠ Templates must stay out of the list. `preCreateActor` flags anything imported from a
   * compendium so it does not pollute targeting and selection dialogs (CLAUDE.md); a picker
   * that ignored the flag would offer every pack vehicle ever dragged in. */
  /* ⚠ Slice from the METHOD, not the first mention of its name — `_onCreateLinkVehicle`
   * appears in the `actions` registration ~3800 lines earlier, and slicing from there sweeps
   * in most of the file and makes these assertions pass on unrelated code. */
  const flow = sheet.slice(sheet.indexOf('static async _onCreateLinkVehicle'),
                           sheet.indexOf('static async _onToggleVehicleMode'));
  t.ok('the flow was located', flow.length > 200 && flow.length < 12000);

  t.ok('…filtered through isLiveActor, the one template rule (F2)', /isLiveActor/.test(flow));

  /* ── No inline handlers in that dialog ───────────────────────────────────────────────── */

  /* ⚠ The old dialog carried `onchange="document.getElementById('veh-blank')…"`. Inline
   * handlers reaching for `document` do not work in the ApplicationV2 rendering context — see
   * CLAUDE.md — so this is a real failure mode, not style. */
  t.is('the vehicle dialog uses no inline event attributes',
    (flow.match(/\son(?:change|click|input)\s*=\s*"/g) ?? []).length, 0);
  t.ok('…wiring through DialogV2\'s render option instead', /render:\s*\(/.test(flow));

  /* ── Summoning, dismissing, wards (found by simulated play 2026-12-23) ─────────────────── */

  /* A player's Confirm Summoning made nothing: `Actor.create` ran on their client. The check above read two sheets only, so
   * every script is read here. What is allowed to create an Actor directly is named, with the reason. */
  const MAY_CREATE = {
    'SR3EQuery.js': 'the GM-side verb itself',
    'documents/SR3ESpiritSummoning.js': '_createSpiritActor, reached only from the sr3e.spirit.summon verb',
    'documents/SR3EWard.js': '_placeAsGM, reached only from the sr3e.ward.place verb',
    'sheets/SR3EAgentSheet.js': 'deploying a GM-owned template',
    'sheets/SR3EHostSheet.js': 'deploying a GM-owned template',
    'sheets/SR3EICSheet.js': 'deploying a GM-owned template',
    'SR3EMatrixGenerator.js': 'a GM tool',
    'macros/generate-chrome-threat.js': 'a GM macro',
    'macros/import-sr3-character.js': 'an import macro',
    'macros/populate-mr-johnsons-contacts.js': 'a GM macro',
  };
  const root = new URL('../scripts/', import.meta.url);
  const files = fs.readdirSync(root, { recursive: true }).map(f => String(f).replaceAll('\\', '/')).filter(f => /\.m?js$/.test(f));
  const creators = files.filter(f => /\bActor(?:\.implementation)?\.create\s*\(/.test(read(f).replace(/^\s*(?:\*|\/\/).*$/gm, '')));
  t.eq('only these files create an Actor directly', creators.sort(), Object.keys(MAY_CREATE).sort());

  const summon = read('documents/SR3ESpiritSummoning.js'), ward = read('documents/SR3EWard.js');
  t.is('the spirit is made in one place', (summon.match(/\._createSpiritActor\(/g) ?? []).length, 1);
  t.ok('…on the GM\'s side', summon.indexOf('._createSpiritActor(') > summon.indexOf('static async _summonAsGM'));
  t.ok('Confirm Summoning asks the GM', /asGM\('sr3e\.spirit\.summon'/.test(summon));
  t.ok('a dismissal asks the GM', /asGM\('sr3e\.spirit\.dismiss'/.test(summon));
  t.is('…and the spirit is deleted in one place', (summon.match(/spiritActor\.delete\(\)/g) ?? []).length, 1);
  t.ok('placing a ward asks the GM', /asGM\('sr3e\.ward\.place'/.test(ward));
  for (const verb of ['sr3e.spirit.summon', 'sr3e.spirit.dismiss', 'sr3e.ward.place']) {
    const body = handlerBody(verb);
    t.ok(`${verb}: once, on the active GM, for an owner`, /SR3EQuery\.once\(rid/.test(body) && /assertActiveGM\(\)/.test(body) && /mayUse\(_requesterId/.test(body));
  }
  t.ok('only a summoned spirit can be dismissed that way', /_spiritFlag\(spirit, 'isSpirit'\)\) throw/.test(handlerBody('sr3e.spirit.dismiss')));

  const { GrantedOwnership: G } = await import('../scripts/data/granted-ownership.mjs');
  const mage = { ownership: { default: 3, pat: 3, watcher: 2 } };
  t.eq('the conjurer\'s owners run the spirit, the table default does not travel', G.of(mage, { id: 'pat' }), { default: 0, pat: 3 });
  t.eq('…also when the GM confirms it', G.of(mage, { id: 'gm', isGM: true }), { default: 0, pat: 3 });
  t.eq('the player who asked runs it', G.of({ ownership: { default: 3 } }, { id: 'sam' }), { default: 0, sam: 3 });
  const owns = (a, u) => a.ownership[u.id] === 3;
  t.eq('who may ask: a GM, an owner, nobody else', [G.allowed({ id: 'gm', isGM: true }, null, owns), G.allowed({ id: 'pat' }, mage, owns), G.allowed({ id: 'watcher' }, mage, owns), G.allowed({ id: 'pat' }, null, owns), G.allowed(null, mage, owns)],
    [true, true, false, false, false]);

  /* ── Cards only the GM may read (found live 2026-12-25) ─────────────────────────────────── */

  /* Foundry shows a whisper to its author too, so a GM-only card made on a player's client is read by that player. */
  const query = readSource('scripts/SR3EQuery.js');
  t.ok('whisperGM: a player\'s client asks the GM\'s to post it', /return SR3EQuery\.asGM\('sr3e\.gm\.whisper', \{ content, speaker, style \}\);/.test(query));
  t.ok('…blind when no GM is on', /blind: true/.test(query));
  // Files that still whisper by hand: each does it on a GM's client alone, or to the owners as well.
  const byHand = { 'SR3EQuery.js': 2, 'sr3e.js': 2, 'SR3EConcealment.js': 1, 'SR3EDataSearch.js': 1, 'SR3EDetection.js': 1, 'SR3EHostRun.js': 1, 'SR3ENpcReset.js': 1, 'SR3EStreet.js': 1, 'documents/SR3EWard.js': 1,
    'SR3EOrthoWorms.js': 1,     // a private result card: the GMs and the player who rolled
    'macros/import-sr3-character.js': 1 };   // the creation check card: the GMs and whoever imported (TODO 437)
  const found = {};
  for (const f of fs.readdirSync(new URL('../scripts/', import.meta.url), { recursive: true }).map(x => String(x).replaceAll('\\', '/')).filter(x => x.endsWith('.js'))) {
    const n = (read(f).match(/users\.filter\(u => u\.isGM\)\.map|getWhisperRecipients\('GM'\)|users\.filter\(u => u\.isGM \|\| payer/g) ?? []).length;
    if (n) found[f] = n;
  }
  t.eq('no new GM-only whisper by hand — use SR3EQuery.whisperGM', Object.fromEntries(Object.entries(found).sort()), Object.fromEntries(Object.entries(byHand).sort()));

  /* ── Results written on someone else's actor (found 2026-12-23) ──────────────────────────── */

  /* A player's roll that lowers an enemy spirit's Force, or marks a host, runs on the player's client. */
  t.ok('setActor: an owner writes, anyone else asks the GM', /static async setActor\(actor, changes\) \{\s*return actor\.isOwner \? actor\.update\(changes\) : SR3EQuery\.asGM\('sr3e\.actor\.set'/.test(QUERY));
  const direct = /\b(?:spirit|host|hostActor|oldHost|targetVehicle)\??\.(?:update|setFlag)\(/;
  for (const rel of ['documents/SR3EActor.js', 'sheets/SR3EActorSheet.js', 'SR3EMIJI.js']) {
    t.ok(`${rel} never writes a spirit, host or target vehicle directly`, !direct.test(read(rel)));
  }
  // A teammate in a ritual, the one a spirit aids, a banisher who loses: another player's character more often than not.
  const mates = [['SR3ERitual.js', /\ba\.(?:update|setFlag|unsetFlag)\(/], ['SR3EConjuring.js', /\bto\.(?:update|setFlag)\(|await (?:actor|sp)\.(?:setFlag|unsetFlag)\(FLAG, '(?:aidSorcery|vanished)'/],
    ['documents/SR3EActor.js', /\bbanisher\??\.(?:update|setFlag)\(/], ['documents/SR3EWard.js', /\ba\.setFlag\(/]];
  for (const [rel, re] of mates) t.ok(`${rel}: someone else's character is written through setActor`, !re.test(readSource(`scripts/${rel}`)));
  t.ok('a spirit handed over is owned by its new master\'s player', /pick\.key === 'give'[\s\S]{0,500}ownership: GrantedOwnership\.of\(to\)/.test(read('SR3EConjuring.js')));
}
