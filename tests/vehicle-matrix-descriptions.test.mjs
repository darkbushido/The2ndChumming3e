/**
 * Every vehicle, drone, cyberdeck, program, agent, IC and host says what it is at the table and in this system · TODO NNN
 * (the maintainer, 2026-11-24: descriptions on all gear, shipping in 0.9.2). The two Matrix rulesets are never mixed.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { VmDescriptions, PACKS } from '../scripts/data/vehicle-matrix-descriptions.mjs';

export const name = 'vehicle-matrix-descriptions';

const ROOT = new URL('../packs-src/', import.meta.url);
const docs = () => PACKS.flatMap(pack => readdirSync(new URL(`${pack}/`, ROOT)).filter(f => f.endsWith('.json'))
  .map(f => ({ pack, d: JSON.parse(readFileSync(new URL(`${pack}/${f}`, ROOT), 'utf8')).doc })));

const noteOf = (all, pack) => all.filter(x => x.pack === pack).map(x => VmDescriptions.noteFor(VmDescriptions.entryOf(x.d)));

export async function run(t) {
  const all = docs();
  const field = d => d.system[VmDescriptions.fieldOf(d)];
  t.ok('the packs carry the vehicles, drones, decks, programs, agents, IC and hosts', all.length >= 400);
  t.eq('every document has an entry', all.filter(({ d }) => !VmDescriptions.entryOf(d)).map(({ pack, d }) => `${pack}: ${d.name}`), []);
  t.eq('every one carries the note in packs-src (node tools/fill-vehicle-matrix-descriptions.mjs)',
    all.filter(({ d }) => !VmDescriptions.hasNote(field(d))).map(({ pack, d }) => `${pack}: ${d.name}`), []);
  t.eq('no note is stale', all.filter(({ d }) => VmDescriptions.withNote(d) !== field(d)).map(({ d }) => d.name), []);

  for (const { pack, d } of all) {
    const e = VmDescriptions.entryOf(d);
    if (!e) continue;
    if (!/p\.?\s?\d|pp\./i.test(e.book) && !/^no printed/.test(e.book) && d.name !== 'Hermes Ikon') t.ok(`${pack}: ${d.name} cites a page`, false);
    if (!e.does || !/Automated:/.test(e.sys)) t.ok(`${d.name} says what it does and what the system automates`, false);
  }

  // The two Matrix rulesets are never mixed.
  const orthoDecks = noteOf(all, 'sr3e-sr3-odm-cyberdecks');
  const mdfDecks = noteOf(all, 'sr3e-mdf-cyberdecks');
  t.ok('every Orthodox deck uses the SR3 p.207 Hacking Pool and never MDF p.11', orthoDecks.length === 8 && orthoDecks.every(n => /SR3 p\.207/.test(n) && !/MDF p\.11/.test(n)));
  t.ok('every Defragged deck uses the MDF p.11 Hacking Pool and never SR3 p.207', mdfDecks.length === 39 && mdfDecks.every(n => /MDF p\.11/.test(n) && !/SR3 p\.207/.test(n)));
  const orthoProg = noteOf(all, 'sr3e-sr3-odm-programs');
  const mdfProg = noteOf(all, 'sr3e-mdf-programs');
  t.ok('Orthodox programs size by SR3 p.223, never MDF p.33', orthoProg.length === 22 && orthoProg.every(n => /SR3 p\.223/.test(n) && !/MDF p\.33/.test(n)));
  t.ok('Defragged programs size by MDF p.33, never SR3 p.223', mdfProg.length === 37 && mdfProg.every(n => /MDF p\.33/.test(n) && !/SR3 p\.223/.test(n)));

  // The note carries each vehicle's own stats (a non-vacuous fixture: Handling 5, Armor 10, SR3 p.310).
  const city = all.find(({ d }) => d.name === 'Ares Citymaster');
  const cityNote = VmDescriptions.noteFor(VmDescriptions.entryOf(city.d));
  t.ok('Citymaster note carries its stats and its printed pages', /Handling 5/.test(cityNote) && /Armor 10/.test(cityNote) && /SR3 p\.310/.test(cityNote));

  // Migration delta: fills a blank once, appends to existing text, never over a note.
  const blank = { type: 'ic', name: 'Killer', system: { icType: 'Killer', grading: 'Gray', rating: 6, memoryRequired: 56, notes: '' } };
  const delta = VmDescriptions.fillDelta(blank);
  t.ok('fillDelta fills a blank owned copy', !!delta && /sr3e-vm-note/.test(delta['system.notes']));
  const prose = { ...blank, system: { ...blank.system, notes: '<p>GM wrote this.</p>' } };
  t.ok('fillDelta keeps existing text above the note', VmDescriptions.fillDelta(prose)['system.notes'].startsWith('<p>GM wrote this.</p>'));
  const noted = { ...blank, system: { ...blank.system, notes: delta['system.notes'].replace('At the table', 'GM edited') } };
  t.is('fillDelta leaves a noted copy alone', VmDescriptions.fillDelta(noted), null);
  t.is('fillDelta is idempotent', VmDescriptions.fillDelta({ ...blank, system: { ...blank.system, notes: delta['system.notes'] } }), null);
  t.is('fillDelta ignores other types', VmDescriptions.fillDelta({ type: 'gear', system: { description: '' } }), null);
  t.ok('a program delta goes to description, not notes',
    'system.description' in VmDescriptions.fillDelta({ type: 'program', name: 'Armor', system: { bookPage: 'sr3.222', multiplier: 3, description: '' } }));
}
