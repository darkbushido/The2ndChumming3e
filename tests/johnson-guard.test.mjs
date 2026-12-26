/**
 * The Little Black Book's Corporate Security Guard (LBB p.38): B5 Q4 S4 I3 W3 C2. Shipped with Willpower and Charisma swapped until 2026-12-25;
 * `tools/audit-johnson-contacts.mjs` missed it because the book's heading is only "CORPORATE SECURITY".
 */
import { readFileSync, readdirSync } from 'node:fs';
import { PackFixes0100 } from '../scripts/data/pack-corrections-0-10-0.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'johnson-guard';
const DIR = new URL('../packs-src/sr3e-mr-johnsons-contacts/', import.meta.url);
const six = a => ['body', 'quickness', 'strength', 'intelligence', 'willpower', 'charisma'].map(k => a[k].base);
const guard = (w, c, over = {}) => ({ name: 'Corporate Security Guard', type: 'npc', system: { attributes: { willpower: { base: w }, charisma: { base: c } } }, ...over });
const FROM = 'Compendium.The2ndChumming3e.sr3e-mr-johnsons-contacts.Actor.BNFhAogDxlAk3cj5';

export async function run(t) {
  const file = readdirSync(DIR).find(f => f.startsWith('corporate-security-guard'));
  const { doc } = JSON.parse(readFileSync(new URL(file, DIR), 'utf8'));
  t.eq('the pack has the printed B Q S I W C', six(doc.system.attributes), [5, 4, 4, 3, 3, 2]);
  t.eq('…and its shown values agree', [doc.system.attributes.willpower.value, doc.system.attributes.charisma.value], [3, 2]);
  t.ok('the migration names the entry the pack has', FROM.endsWith(doc._id));
  const gen = readSource('scripts/macros/populate-mr-johnsons-contacts.js');
  t.ok('the generator agrees', /'Corporate Security Guard', 38, \{[^}]*charisma: 2, intelligence: 3, willpower: 3/.test(gen));

  const want = { 'system.attributes.willpower.base': 3, 'system.attributes.charisma.base': 2 };
  t.eq('an old copy is corrected', PackFixes0100.fixGuard(guard(2, 3)), want);
  t.eq('…also one renamed, by its source', PackFixes0100.fixGuard(guard(2, 3, { name: 'Bob', _stats: { compendiumSource: FROM } })), want);
  t.is('a corrected copy is left alone', PackFixes0100.fixGuard(guard(3, 2)), null);
  t.is("a GM's own numbers are kept", PackFixes0100.fixGuard(guard(4, 3)), null);
  t.is('anyone else is not touched', PackFixes0100.fixGuard(guard(2, 3, { name: 'Dock Worker' })), null);
  t.is('nor a copy of something else with that name', PackFixes0100.fixGuard(guard(2, 3, { _stats: { compendiumSource: 'Actor.x' } })), null);
  t.ok('the migration runs it', /fixActor: actor => PackFixes0100\.fixGuard\(actor\)/.test(readSource('scripts/SR3EMigrations.js')));
}
