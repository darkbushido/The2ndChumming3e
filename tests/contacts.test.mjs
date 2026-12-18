/**
 * Contacts — SR3's Level 1-3 · SR3 p.255-256 (TODO 269). Pure rules in scripts/data/contacts.mjs.
 *
 * ⚠ Fixtures are chosen so the wrong readings differ: Level 2 is +1 die and Willpower 5, Level 3 is +2 and Willpower 6,
 * Level 1 rolls INTELLIGENCE 6 to recall (not a refusal). An old Loyalty 5 becomes Level 3 (held), not 5.
 */
import { ContactLevels, ContactStats, LEVELS, FREE_CONTACTS } from '../scripts/data/contacts.mjs';
import { readFileSync } from 'node:fs';

export const name = 'contacts';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

export async function run(t) {
  const C = ContactLevels;

  t.is('Level 1 gives no dice', C.extraDice(1), 0);
  t.is('Level 2 gives 1 die', C.extraDice(2), 1);
  t.is('Level 3 gives 2 dice', C.extraDice(3), 2);
  t.is('a level above 3 is held to 3', C.clamp(5), 3);
  t.is('a level below 1 (or junk) is 1', [C.clamp(0), C.clamp('x'), C.clamp(-2)].join(), '1,1,1');

  t.eq('Level 1 recalls on an opposed Intelligence (6) test', C.opposedTest(1), { attribute: 'Intelligence', tn: 6, purpose: 'recall the runner' });
  t.eq('Level 2 refuses on an opposed Willpower (5) test', C.opposedTest(2), { attribute: 'Willpower', tn: 5, purpose: 'refuse to answer about the runner' });
  t.eq('Level 3 refuses on an opposed Willpower (6) test', C.opposedTest(3), { attribute: 'Willpower', tn: 6, purpose: 'refuse to answer about the runner' });
  t.ok('the summary names the level, dice and test', /Level 3 Friend for life — \+2 Etiquette dice.*Willpower \(6\).*SR3 p\.256/.test(C.summary(3)));
  t.ok('Level 1 summary says no bonus dice', /no bonus dice.*Intelligence \(6\)/.test(C.summary(1)));
  t.is('three levels are defined', Object.keys(LEVELS).length, 3);

  /* ── The migration ─────────────────────────────────────────────────────────── */
  const contact = sys => ({ type: 'contact', system: sys });
  t.eq('Loyalty 5 becomes Level 3, and both old fields are zeroed',
    C.migrationDelta(contact({ loyalty: 5, connection: 2 })), { 'system.loyalty': 0, 'system.connection': 0, 'system.level': 3 });
  t.eq('Loyalty 2 becomes Level 2', C.migrationDelta(contact({ loyalty: 2, connection: 6 }))?.['system.level'], 2);
  t.eq('a contact with only a Connection is zeroed and its Level left alone',
    C.migrationDelta(contact({ loyalty: 0, connection: 4, level: 3 })), { 'system.loyalty': 0, 'system.connection': 0 });
  t.is('an already-migrated contact is left alone (idempotent)', C.migrationDelta(contact({ loyalty: 0, connection: 0, level: 2 })), null);
  t.is('only contacts are touched', C.migrationDelta({ type: 'gear', system: { loyalty: 3 } }), null);

  /* ── Warnings: notes, never refusals ───────────────────────────────────────── */
  t.ok('a Level 3 contact carries the never-start-at-3 note', C.warnings({ level: 3 }).some(w => /never start at Level 3/.test(w)));
  t.eq('Levels 1-2 raise nothing', [C.warnings({ level: 1 }), C.warnings({ level: 2 })], [[], []]);
  t.ok('a third contact at creation is noted', C.warnings({ level: 1, contactCount: FREE_CONTACTS + 1, atCreation: true }).length === 1);
  t.eq('…but not in play', C.warnings({ level: 1, contactCount: 5 }), []);

  /* ── Stats ─────────────────────────────────────────────────────────────────── */
  const own = { charisma: 3, intelligence: 4, etiquette: 2 };
  t.eq('a linked actor’s stats win', [ContactStats.resolve({ cha: 5, int: 6, etiquette: { rating: 4 } }, own).cha, ContactStats.resolve({ cha: 5, int: 6, etiquette: { rating: 4 } }, own).etiquette.rating], [5, 4]);
  const bare = ContactStats.resolve(null, own);
  t.eq('a bare contact uses its own', [bare.cha, bare.int, bare.etiquette.rating, bare.source], [3, 4, 2, 'own']);
  t.eq('no stats anywhere is null, not 0', [ContactStats.resolve(null, {}).cha, ContactStats.resolve(null, {}).etiquette, ContactStats.resolve(null, {}).source], [null, null, 'none']);

  /* ── Source-level: nothing still reads Loyalty / Connection as a rating ──────── */
  const models = read('scripts/data/ItemDataModels.js');
  const contactModel = models.slice(models.indexOf('export class ContactData'));
  t.ok('the model stores a 1-3 level', /level:\s+new NumberField\(\{ integer: true, initial: 1, min: 1, max: 3 \}\)/.test(contactModel));
  t.ok('the retired fields default to 0 (migrated)', /loyalty:\s+new NumberField\(\{ integer: true, initial: 0/.test(contactModel));
  for (const f of ['scripts/sheets/SR3EActorSheet.js', 'scripts/sheets/SR3EItemSheet.js', 'scripts/SR3EPurchase.js', 'scripts/SR3ELegwork.js', 'scripts/data/print-sheet.mjs', 'scripts/data/record-sheet.mjs', 'scripts/macros/import-sr3-character.js']) {
    const s = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    t.ok(`${f} no longer reads Loyalty or Connection`, !/system\??\.(loyalty|connection)|\.loyalty|\.connection|Loyalty|Connection \(/.test(s));
  }
  const mig = read('scripts/SR3EMigrations.js');
  t.ok('a 0.10.0 migration converts contacts', /version: '0\.10\.0',\s*label: 'Contacts have an SR3 Level[^']*',[\s\S]{0,1200}ContactLevels\.migrationDelta/.test(mig));
}
