/**
 * Book-page tooltips on the sheets · TODO 438 (`scripts/data/page-refs.mjs`).
 *
 * ⚠ Calls go through `PageRefs.x(…)`, never a destructured copy, so the mutants can bite.
 */
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PageRefs, PAGE_REFS, HEADING_REFS, BOOK_LAST_PAGE } from '../scripts/data/page-refs.mjs';
import { BOOK_ABBREVIATIONS } from '../scripts/data/book-page.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'page-refs';

const root = fileURLToPath(new URL('..', import.meta.url));
const walk = dir => readdirSync(dir).flatMap(f => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : /\.(js|mjs)$/.test(f) ? [p] : [];
});

/** Each sheet file and the kind it renders as. */
const SHEETS = {
  SR3EActorSheet: 'character', SR3EAgentSheet: 'agent', SR3EHostSheet: 'host',
  SR3EHostSheetOrthodox: 'host-orthodox', SR3EICSheet: 'ic', SR3EICSheetOrthodox: 'ic-orthodox',
  SR3EItemSheet: 'item', SR3EVehicleSheet: 'vehicle', SR3EWardSheet: 'ward',
};

/** Every `[book, pages]` pair anywhere inside an entry, and every sheet-kind key it uses. */
function leaves(entry, out = [], kinds = []) {
  if (!entry) return { out, kinds };
  if (Array.isArray(entry)) {
    if (Array.isArray(entry[0])) entry.forEach(e => leaves(e, out, kinds));
    else out.push(entry);
  } else {
    for (const [k, v] of Object.entries(entry)) {
      if (k !== 'defragged' && k !== 'orthodox') kinds.push(k);
      leaves(v, out, kinds);
    }
  }
  return { out, kinds };
}

/** A stand-in element: attributes and text, nothing else. */
const el = (attrs = {}, textContent = '') => ({
  attrs: { ...attrs },
  textContent,
  getAttribute(n) { return this.attrs[n] ?? null; },
  setAttribute(n, v) { this.attrs[n] = String(v); },
});
const rootOf = (actions, headings = []) => ({
  querySelectorAll: sel => sel === '[data-action]' ? actions : headings,
});

export async function run(t) {
  /* ── The table ──────────────────────────────────────────────────────────────────── */
  const source = walk(join(root, 'scripts'))
    .filter(f => !f.endsWith('page-refs.mjs'))
    .map(f => readSource(f.slice(root.length).replace(/\\/g, '/'))).join('\n');

  const unknown = Object.keys(PAGE_REFS).filter(a => !source.includes(`data-action="${a}"`));
  t.eq('every key is a real data-action in scripts/', unknown, []);

  const hdrs = [...source.matchAll(/class="section-hdr[^"]*"[^>]*>(?:\$\{_dragHdr\('([^']+)'\)\}|([^<$]*))/g)]
    .map(m => (m[1] ?? m[2]).trim());
  t.eq('every heading key starts a real section heading',
    Object.keys(HEADING_REFS).filter(k => !hdrs.some(h => h.startsWith(k))), []);

  const bad = [];
  const badKinds = [];
  for (const [key, entry] of [...Object.entries(PAGE_REFS), ...Object.entries(HEADING_REFS)]) {
    const { out, kinds } = leaves(entry);
    if (!out.length) bad.push(`${key}: no reference`);
    badKinds.push(...kinds.filter(k => !Object.values(SHEETS).includes(k)).map(k => `${key}: ${k}`));
    for (const [book, pages] of out) {
      const last = BOOK_LAST_PAGE[book];
      if (!last || !BOOK_ABBREVIATIONS[book]) { bad.push(`${key}: unknown book ${book}`); continue; }
      for (const span of String(pages).split(',')) {
        const [from, to = from] = span.split('-').map(Number);
        if (!(Number.isInteger(from) && from > 0 && Number.isInteger(to) && to >= from && to <= last)) {
          bad.push(`${key}: ${book} ${pages}`);
        }
      }
    }
  }
  t.eq('every page is a positive number inside its book', bad, []);
  t.eq('every sheet kind named is one a sheet renders as', badKinds, []);

  /* ── The text ───────────────────────────────────────────────────────────────────── */
  t.is('book first, then page', PageRefs.text(['sr3', '123']), 'SR3 p.123');
  t.is('a heading behind its drag handle is found', PageRefs.headingKey(' \u22ee\u22eeFirearms (2)'), 'Firearms');
  t.is('a heading behind an icon is found', PageRefs.headingKey('\u2726 Sorcery'), 'Sorcery');
  t.is('a heading with no page', PageRefs.headingKey('\u22ee\u22eeGear'), undefined);
  t.is('a range reads "pp."', PageRefs.text(['sr3', '109-114']), 'SR3 pp.109-114');
  t.is('two books are both named', PageRefs.text(PAGE_REFS.shockRecharge), 'SR3 pp.124,276 · M&M p.42');
  t.is('a vehicle gun is gunnery', PageRefs.text(PAGE_REFS.rollWeapon, { kind: 'vehicle' }), 'SR3 pp.151-153');
  t.is('a character gun is ranged combat', PageRefs.text(PAGE_REFS.rollWeapon, { kind: 'character' }), 'SR3 pp.109-114');
  t.is('Defragged dumpshock cites the Defragged book',
    PageRefs.text(PAGE_REFS.rollDumpshock, { ruleset: 'defragged' }), 'Matrix Defragged p.27');
  t.is('Orthodox dumpshock cites the core book',
    PageRefs.text(PAGE_REFS.rollDumpshock, { ruleset: 'orthodox' }), 'SR3 p.227');
  t.is('a Defragged-only action says nothing under Orthodox',
    PageRefs.text(PAGE_REFS.rollCybercombat, { ruleset: 'orthodox' }), '');
  t.is('a kind the entry does not name says nothing', PageRefs.text(PAGE_REFS.damageBox, { kind: 'ic' }), '');

  /* ── Merging into a tooltip ─────────────────────────────────────────────────────── */
  const bare = el();
  PageRefs.merge(bare, 'SR3 p.38');
  t.eq('with no hover text it sets data-tooltip', bare.attrs, { 'data-tooltip': 'SR3 p.38' });

  const titled = el({ title: 'Roll Body' });
  PageRefs.merge(titled, 'SR3 p.38');
  t.eq('an existing title is kept and added to', titled.attrs, { title: 'Roll Body — SR3 p.38' });

  const tipped = el({ 'data-tooltip': 'Roll Body' });
  PageRefs.merge(tipped, 'SR3 p.38');
  t.eq('an existing data-tooltip is kept and added to', tipped.attrs, { 'data-tooltip': 'Roll Body — SR3 p.38' });

  PageRefs.merge(bare, 'SR3 p.38');
  PageRefs.merge(titled, 'SR3 p.38');
  PageRefs.merge(tipped, 'SR3 p.38');
  t.eq('a second render adds nothing', [bare.attrs, titled.attrs, tipped.attrs], [
    { 'data-tooltip': 'SR3 p.38' }, { title: 'Roll Body — SR3 p.38' }, { 'data-tooltip': 'Roll Body — SR3 p.38' },
  ]);

  const cited = el({ title: 'Stop sustaining (p.178)' });
  PageRefs.merge(cited, 'SR3 p.38');
  const cited2 = el({ title: 'Heal (SR3 pp.126-129)' });
  PageRefs.merge(cited2, 'SR3 p.38');
  t.eq('text that already cites a page is left alone', [cited.attrs.title, cited2.attrs.title],
    ['Stop sustaining (p.178)', 'Heal (SR3 pp.126-129)']);

  /* ── Applying to a rendered sheet ───────────────────────────────────────────────── */
  const roll = el({ 'data-action': 'rollAttr', title: 'Roll Body' });
  const edit = el({ 'data-action': 'itemEdit', title: 'Edit' });
  const tab  = el({ 'data-action': 'switchTab' });
  const head = el({}, '  Adept Powers ');
  const other = el({}, 'Gear');
  const sheet = rootOf([roll, edit, tab], [head, other]);
  PageRefs.apply(sheet, 'character', 'defragged');
  PageRefs.apply(sheet, 'character', 'defragged');
  t.is('a rules button gets its page once', roll.attrs.title, 'Roll Body — SR3 pp.38-39');
  t.eq('edit and tabs get nothing', [edit.attrs.title, tab.attrs['data-tooltip']], ['Edit', undefined]);
  t.eq('a rules heading gets its page, another does not',
    [head.attrs['data-tooltip'], other.attrs['data-tooltip']], ['SR3 pp.168-170', undefined]);

  /* ── Every sheet calls it ───────────────────────────────────────────────────────── */
  const sheetFiles = readdirSync(join(root, 'scripts/sheets')).map(f => f.replace(/\.js$/, '')).sort();
  t.eq('every sheet file is named above', sheetFiles, Object.keys(SHEETS).sort());
  for (const [file, kind] of Object.entries(SHEETS)) {
    const src = readSource(`scripts/sheets/${file}.js`);
    const body = src.match(/\n {2}_onRender\([^)]*\) \{\n([\s\S]*?)\n {2}\}\n/)?.[1] ?? '';
    t.ok(`${file} adds page references in _onRender`, body.includes(`PageRefs.apply(this.element, '${kind}')`));
  }
}
