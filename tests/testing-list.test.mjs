/**
 * TESTING.md is the maintainer's list and nothing else (their rule, 2026-12-28): each item says why it needs them, a finished one is
 * removed, and every check a test or the agent can do lives in LIVE-CHECKS.md.
 */
import { readSource } from './helpers/source.mjs';

export const name = 'testing-list';

export function run(t) {
  const text = readSource('TESTING.md'), items = text.split(/^- /m).slice(1);
  t.ok('there is a list', items.length > 0);
  t.eq('every item is an open box that says why it needs the maintainer', items.filter(i => !/^\[ \] /.test(i) || !/\*Only you: [^*]+\*/.test(i)).map(i => i.slice(0, 60)), []);
  t.ok('it stays one page', text.split('\n').length <= 80);
  t.ok('no numbered sections: those are LIVE-CHECKS.md\'s', !/^## \d+\./m.test(text));
  const checks = readSource('LIVE-CHECKS.md');
  t.ok('the agent\'s list says whose it is, and points here', /the agent's to do/.test(checks.slice(0, 600)) && checks.slice(0, 600).includes('TESTING.md'));
}
