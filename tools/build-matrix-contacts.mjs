/**
 * Build the Matrix sourcebook's eight statted Matrix contacts (Matrix pp.126-128, TODO 441) into the contacts pack,
 * in the folder "Matrix Contacts". Items are resolved against the shipped packs with the Sample Characters builder's helpers.
 *
 *   node tools/build-matrix-contacts.mjs     # write packs-src/sr3e-mr-johnsons-contacts/ (then npm run packs:build)
 *
 * ⚠ **Generated** (`flags.The2ndChumming3e.generatedBy: 'build-matrix-contacts'`): never hand-edit; change the data and re-run.
 * ⚠ Only this tool's own files are replaced — the Little Black Book entries beside them are not touched.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { embedded, resolve, skillItem, idFor, slugName } from './build-core-archetypes.mjs';
import { MATRIX_CONTACTS } from './data/matrix-contacts.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'packs-src', 'sr3e-mr-johnsons-contacts');
const SYSTEM_ID = 'The2ndChumming3e';
export const GENERATOR = 'build-matrix-contacts';
export const FOLDER = { name: 'Matrix Contacts', _id: createHash('sha1').update('sr3e-contacts-Matrix Contacts').digest('hex').slice(0, 16) };
const STAMP = 1788537621572;

/** A deck, from the Orthodox cyberdeck pack (not one the Sample Characters resolver reads by name). */
function deckItem(name) {
  const dir = join(ROOT, 'packs-src', 'sr3e-sr3-odm-cyberdecks');
  for (const f of readdirSync(dir)) {
    const { doc } = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    if (doc.name === name) return { name: doc.name, type: doc.type, img: doc.img, system: structuredClone(doc.system), id: doc._id, pack: 'sr3e-sr3-odm-cyberdecks' };
  }
  return null;
}

const gear = (name, o) => ({ name, type: 'gear', system: { quantity: 1, cost: 0, weight: 0, description: o.note ? `<p>${o.note}</p>` : '', rating: o.r ?? null, bookPage: '' } });

function itemFor(a, [t, name, o = {}]) {
  if (t === 'deck') return deckItem(name) ?? gear(name, o);
  const hit = resolve(a, { t, n: name, r: o.r });
  // Nothing in the packs: a plain gear item with the printed name, never an invented cyberware row.
  const out = hit.generic ? gear(name, o) : hit;
  if (hit.generic) out.system.bookPage = `mat.${a.page}`;
  if (o.note && !hit.generic && 'description' in out.system) out.system.description = `<p>${o.note}</p>${out.system.description ?? ''}`;
  return out;
}

export function buildActor(a, template) {
  const tpl = structuredClone(template);
  const id = idFor(`matrix-contact|${a.key}`);
  const attr = n => ({ base: n, value: n, mod: 0, force: 0 });
  const sys = tpl.system;
  Object.assign(sys, {
    metatype: 'human', nuyen: 0, karma: 0, totalKarma: 0, karmaPool: a.karma, professionalRating: a.rating, bookPage: `mat.${a.page}`,
    initiativeDiceBonus: a.diceBonus ?? 0, equippedCyberdeck: '', magicTradition: '', magicType: '', magicTotem: '',
    notes: `<p>Matrix, p.${a.page}. PR ${a.rating}. Karma Pool ${a.karma}.</p><p>As printed: ${a.printed}</p><p>Knowledge skills also: ${a.others}.</p>`,
  });
  Object.assign(sys.attributes, {
    body: attr(a.attrs.b), quickness: attr(a.attrs.q), strength: attr(a.attrs.s), charisma: attr(a.attrs.c),
    intelligence: attr(a.attrs.i), willpower: attr(a.attrs.w), magic: attr(0),
    essence: { base: 6, value: a.essence, force: 0, lost: Number((6 - a.essence).toFixed(2)) },
    reaction: { base: 3, value: 3, reactionBonus: 0, diceBonus: 0, override: false, force: 0 },
  });

  const items = [];
  const push = (seed, built) => {
    const e = embedded(id, seed, built, built.pack);
    e.img ??= 'icons/svg/item-bag.svg';
    items.push(e);
  };
  for (const [tier, list] of [['active', a.active], ['knowledge', a.knowledge]]) {
    for (const [name, rating, spec = '', meta] of list) {
      const s = skillItem(a, { tier, name, rating, spec }, 0);
      if (meta) Object.assign(s.system, meta);
      push(`skill|${name}`, s);
    }
  }
  a.items.forEach((it, i) => push(`item|${i}|${it[1]}`, itemFor(a, it)));
  const deck = items.find(i => i.type === 'cyberdeck');
  if (deck) sys.equippedCyberdeck = deck._id;

  const doc = {
    ...tpl, _id: id, name: a.name, type: 'character', img: 'icons/svg/mystery-man.svg', items: items.map(i => i._id), effects: [],
    folder: FOLDER._id, ownership: { default: 0 }, flags: { [SYSTEM_ID]: { isTemplate: false, generatedBy: GENERATOR } },
    _stats: { ...tpl._stats, compendiumSource: null, duplicateSource: null, lastModifiedBy: null, createdTime: STAMP, modifiedTime: STAMP, systemVersion: null, coreVersion: '14' },
    sort: 0,
  };
  doc.prototypeToken.name = a.name;
  doc.prototypeToken.texture.src = 'icons/svg/mystery-man.svg';
  const map = Object.fromEntries(items.map(i => [`!actors.items!${id}.${i._id}`, i]).sort(([x], [y]) => (x < y ? -1 : 1)));
  return { _key: `!actors!${id}`, doc, embedded: map };
}

export function buildAll() {
  const tplFile = readdirSync(DIR).find(f => f.startsWith('corp-decker.'));
  const template = JSON.parse(readFileSync(join(DIR, tplFile), 'utf8')).doc;
  const files = new Map();
  for (const a of MATRIX_CONTACTS) {
    const g = buildActor(a, template);
    files.set(`${slugName(a.name)}.${g.doc._id}.json`, `${JSON.stringify(g, null, 2)}\n`);
  }
  const folder = { _id: FOLDER._id, name: FOLDER.name, type: 'Actor', description: '', folder: null, sorting: 'a', sort: 1100000, color: null, flags: {},
    _stats: { compendiumSource: null, duplicateSource: null, coreVersion: '14', systemId: SYSTEM_ID, systemVersion: null, createdTime: STAMP, modifiedTime: STAMP, lastModifiedBy: null } };
  files.set(`_folder.${slugName(FOLDER.name)}.${FOLDER._id}.json`, `${JSON.stringify({ _key: `!folders!${FOLDER._id}`, doc: folder, embedded: {} }, null, 2)}\n`);
  return files;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = buildAll();
  for (const f of readdirSync(DIR)) {
    const path = join(DIR, f);
    const { doc } = JSON.parse(readFileSync(path, 'utf8'));
    if (doc._id === FOLDER._id || doc.flags?.[SYSTEM_ID]?.generatedBy === GENERATOR) rmSync(path);
  }
  for (const [n, text] of files) writeFileSync(join(DIR, n), text);
  console.log(`Wrote ${files.size} files to ${DIR}`);
}
