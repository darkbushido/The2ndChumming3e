/**
 * guides/sample-characters.md — every sample character in the SR3 books (TODO 316).
 *
 * Maintainer's choices, 2026-11-22: stat blocks transcribed, a one-line summary in our own words,
 * NEVER the books' narrative text or quotes; every entry cites a book and printed page; the
 * fan-made Matrix Defragged entries are marked as fan-made. These checks pin all of that.
 */
import { readFileSync } from 'node:fs';

export const name = 'sample-characters-guide';
const page = readFileSync(new URL('../guides/sample-characters.md', import.meta.url), 'utf8').replace(/\r/g, '');

export async function run(t) {
  const entries = page.split(/^#{3,4} /m).slice(1).map(s => s.split('\n'));
  // Each character's subtitle line: *<race / role> · (BOOK p.N)* — one per character entry.
  const cites = page.match(/^\*.*\((?:SR3|NS|Matrix|MDF) pp?\.\d.*\)\*$/gm) ?? [];
  const core = page.slice(page.indexOf('## Core Rules archetypes'), page.indexOf('## Fan-made'));
  t.is('all sixteen core archetypes are listed', (core.match(/^### /gm) ?? []).length, 16);
  t.ok('…each citing its stat page and record sheet',
    (core.match(/\(SR3 p\.\d+; record sheet p\.32[6-9]\)/g) ?? []).length === 16);
  t.is('every character carries a book and printed page (16 core, 4 NS, 8 Matrix, 2 MDF)', cites.length, 30);
  t.ok('every character has an Attributes line',
    entries.filter(e => e.some(l => /^\*.*· \(/.test(l))).every(e => e.some(l => l.startsWith('- **Attributes:**'))));
  // Narrative text stays in the books: no paragraph between entries longer than one summary line.
  const prose = page.split('\n').filter(l => l && !/^[-#|>*{1]/.test(l) && !l.startsWith('   '));
  t.ok('no copied narrative — every prose line is short', prose.every(l => l.length <= 260));
  t.ok('the Matrix Defragged section is marked fan-made', /## Fan-made: The Matrix Defragged\n\n\{: \.house \}/.test(page));
  t.ok('…and so is its opposition block', /### Security Decker \(fan-made\)/.test(page));
  t.ok('the Matrix contacts warn about that book\'s attribute order', /B Q S I W C E R/.test(page));
  t.ok('no PDF purchaser watermark leaked in', !/order #|Order #/.test(page));
  t.ok('the home page links the page', /\(sample-characters\/\)/.test(
    readFileSync(new URL('../guides/index.md', import.meta.url), 'utf8')));
}
