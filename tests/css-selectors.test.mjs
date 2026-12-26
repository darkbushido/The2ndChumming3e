/**
 * A selector list with a missing comma joins two selectors into one ("`.a` newline `.b`" matches a `.b` INSIDE an `.a`), so both lose
 * the rule and nothing errors. Found 2026-12-26: `.sr-icmonitor-btn` in four button lists of styles/sr3e.css.
 */
import { readFileSync } from 'node:fs';

export const name = 'css-selectors';

/** Lines that end a selector with neither a comma nor a brace, directly above another selector line. */
export function joined(css) {
  const lines = css.replace(/\/\*[\s\S]*?\*\//g, c => c.replace(/[^\n]/g, '')).split('\n');
  return lines.flatMap((l, i) => (/^[.#][\w-][^{};,]*$/.test(l.trim()) && /^[.#][\w-]/.test((lines[i + 1] ?? '').trim()) ? [`${i + 1}: ${l.trim()}`] : []));
}

export async function run(t) {
  t.eq('no selector runs into the next line', joined(readFileSync(new URL('../styles/sr3e.css', import.meta.url), 'utf8')), []);
  t.eq('a missing comma is caught', joined('.a,\n.b\n.c {\n  color: red;\n}'), ['2: .b']);
  t.eq('a good list is not', joined('.a,\n.b,\n.c {\n  color: red;\n}\n.d { x: y }\n.e { x: y }'), []);
}
