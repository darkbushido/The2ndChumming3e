/**
 * The guide's spell and gear catalogue pages (0.9.2) are generated from packs-src/ by
 * `tools/build-guide-catalog.mjs` (`npm run guides:catalog`). Every pack spell and gear document lands on
 * exactly one page, the generator is deterministic, the committed pages match the packs, and a summary is
 * only ever the system's own paraphrase.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { buildPages, loadDocs, gearSummary, cell, ROOT } from '../tools/build-guide-catalog.mjs';

export const name = 'guide-catalog';

const CATALOGUED = { items: ['spell', 'firearm', 'melee', 'projectile', 'ammunition', 'armor', 'cyberware', 'bioware',
  'drug', 'medical', 'gear', 'vehicleweapon', 'vehiclemod', 'cyberdeck', 'program'], actors: ['vehicle'] };

export async function run(t) {
  const docs = loadDocs();
  const a = buildPages(docs), b = buildPages(loadDocs());
  t.ok('two runs give byte-identical pages', JSON.stringify(a.files) === JSON.stringify(b.files));

  const wanted = docs.filter(e => CATALOGUED[e.collection]?.includes(e.doc.type));
  const missing = wanted.filter(e => !a.placed.has(`${e.pack}/${e.doc._id}`));
  t.ok(`every catalogued pack document is on a page (${missing.slice(0, 5).map(e => e.doc.name).join(', ')})`, missing.length === 0);
  const twice = [...a.placed].filter(([, pages]) => pages.length !== 1);
  t.ok(`no document is on two pages (${twice.slice(0, 5).map(x => x.join(' → ')).join('; ')})`, twice.length === 0);
  t.ok('more than 2000 documents catalogued', a.placed.size > 2000);

  const stale = Object.entries(a.files).filter(([rel, text]) => {
    const abs = join(ROOT, 'guides', rel);
    return !existsSync(abs) || readFileSync(abs, 'utf8') !== text;
  }).map(([rel]) => rel);
  t.ok(`committed guide pages match the packs — run npm run guides:catalog (${stale.join(', ')})`, stale.length === 0);

  const idx = readFileSync(join(ROOT, 'guides', 'index.md'), 'utf8');
  const unlinked = Object.keys(a.files).filter(r => !r.endsWith('index.md') && !idx.includes(`(${r.replace(/\.md$/, '/')})`));
  t.ok(`the home page links every catalogue page (${unlinked.join(', ')})`, unlinked.length === 0);

  t.ok('summary: first sentence of "At the table", citation dropped',
    gearSummary('<p>x</p><div><p><strong>At the table</strong> (SR3 p.280; CC p.34 (Max-Gyro)): A harness. Wearer gets more.</p></div>') === 'A harness.');
  t.ok('summary: "What it does." paragraph', gearSummary('<p><strong>What it does.</strong> Burns things. Also more. <em>· SR3 p.1</em></p>') === 'Burns things.');
  t.ok('summary: none without the paragraph', gearSummary('<p>Unarmed = (STR+3)M Stun</p>') === '');
  t.ok('cell escapes pipes and HTML', cell('a|b<c>') === 'a\\|b&lt;c&gt;');
}
