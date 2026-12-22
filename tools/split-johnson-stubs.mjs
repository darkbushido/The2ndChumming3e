#!/usr/bin/env node
/**
 * The Little Black Book contacts' compound gear stubs, split or retyped, and their magic fields · TODO 326.
 *
 *   node tools/split-johnson-stubs.mjs           correct packs-src, then run: npm run packs:build
 *   node tools/split-johnson-stubs.mjs --check   exit 1 if anything would change — changes nothing
 *
 * The table and the untouched-stub rule are `JohnsonStubs` (`scripts/data/johnson-stubs.mjs`, shared with the 0.10.0
 * migration), so a re-run is a no-op.
 *
 * ⚠ Reads and writes `packs-src/` only (never a LevelDB).
 */
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readSourceDir, writeSourceDir } from './lib/pack-source.mjs';
import { idFor } from './fix-johnson-gear.mjs';
import { JohnsonStubs, REPLACEMENTS, noteHtml } from '../scripts/data/johnson-stubs.mjs';
import { CONTACTS_PACK } from '../scripts/data/johnson-gear-fixes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'packs-src');
const SRC = join(ROOT, CONTACTS_PACK);

/** A replacement as this contact's own item: the pack entry, its id derived from the contact and name. */
export function replacement(actor, name, stubSibling, packEntry) {
  const { pack, id, note } = REPLACEMENTS[name];
  const doc = structuredClone(packEntry);
  if (note) doc.system.description = `${doc.system.description ?? ''}\n${noteHtml(note, note.text)}`;
  delete doc.folder;
  delete doc.flags;
  return {
    ...doc,
    _id: idFor(`${actor.name}|stub|${name}`),
    name,
    folder: null,
    flags: {},
    sort: stubSibling?.sort ?? 0,
    ownership: structuredClone(stubSibling?.ownership ?? { default: 0 }),
    _stats: {
      ...(stubSibling?._stats ?? {}),
      compendiumSource: `Compendium.The2ndChumming3e.${pack}.Item.${id}`,
    },
  };
}

/** Apply the plan to the contacts' entries (Map key → document); `lookup(pack, id)` gives a pack entry. Returns the count. */
export function splitEntries(entries, lookup, log = () => {}) {
  let changed = 0;
  const actors = [...entries].filter(([k]) => k.startsWith('!actors!')).map(([, d]) => d);
  for (const a of actors) {
    const source = { compendiumSource: `Compendium.The2ndChumming3e.${CONTACTS_PACK}.Actor.${a._id}` };
    const key = id => `!actors.items!${a._id}.${id}`;
    const items = (a.items ?? []).map(id => entries.get(key(id))).filter(Boolean);
    const p = JohnsonStubs.plan({ ...a, _stats: source, items }, items);
    if (!p) continue;
    const sibling = entries.get(key(p.deletes[0] ?? p.updates[0]?._id));
    const adds = p.adds.map(name => {
      const { pack, id } = REPLACEMENTS[name];
      const src = lookup(pack, id);
      if (!src) throw new Error(`${pack}/${id} is missing`);
      return replacement(a, name, sibling, src);
    });
    for (const [path, value] of Object.entries(p.actorUpdate ?? {})) a.system[path.slice('system.'.length)] = value;
    for (const u of p.updates) entries.get(key(u._id)).system.description = u['system.description'];
    for (const id of p.deletes) entries.delete(key(id));
    for (const item of adds) entries.set(key(item._id), item);
    a.items = a.items.filter(id => !p.deletes.includes(id)).concat(adds.map(i => i._id));
    changed++;
    log(`  ${a.name}: ${p.deletes.length} stub(s) replaced, ${adds.length} item(s) added, ${p.updates.length} note(s)`
      + `${p.actorUpdate ? `, ${JSON.stringify(p.actorUpdate)}` : ''}`);
  }
  return changed;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const CHECK = process.argv.includes('--check');
  const packs = new Map();
  const lookup = (pack, id) => {
    if (!packs.has(pack)) packs.set(pack, readSourceDir(join(ROOT, pack)));
    return packs.get(pack).get(`!items!${id}`);
  };
  const entries = readSourceDir(SRC);
  const changed = splitEntries(entries, lookup, s => console.log(s));
  if (!CHECK && changed) writeSourceDir(SRC, entries);
  console.log(`\n${CHECK ? 'Would change' : 'Changed'}: ${changed} contacts`);
  if (CHECK && changed) process.exit(1);
}
