/**
 * Little Black Book contacts' cyberware grade · TODO 294. `scripts/data/johnson-grades.mjs` (shared by
 * `tools/fix-johnson-grades.mjs` and the 0.10.0 migration), and the shipped pack and generator it corrects.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { installGlobals, installGame } from './helpers/foundry.mjs';
import { JohnsonGrades as J, CONTACT_GRADES } from '../scripts/data/johnson-grades.mjs';
import { CONTACTS_PACK } from '../scripts/data/johnson-gear-fixes.mjs';
import { parseGenerator } from '../tools/lib/johnson-generator.mjs';

installGlobals();
const { SR3E } = await import('../scripts/config.js');
installGame({ sr3e: { SR3E } });
const { SR3EActor } = await import('../scripts/documents/SR3EActor.js');

export const name = 'johnson-grades';
const src = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

/** The book, per contact (LBB printed page). Every contact not named here has no stated grade. */
const PRINTED = {
  'Mercenary': 'Alpha',                        // p.40
  'Corp Bodyguard': 'Alpha',                   // p.49
  'SWAT Team Member': 'Alpha',                 // p.63
  'Elite Black Clinic Cybersurgeon': 'Beta',   // p.65, printed "betware"
};

export async function run(t) {
  // The shipped pack: grade per contact.
  const dir = new URL(`../packs-src/${CONTACTS_PACK}/`, import.meta.url);
  const seen = new Set();
  for (const f of readdirSync(dir)) {
    if (f.startsWith('_')) continue;
    const { doc, embedded } = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
    const ware = Object.values(embedded ?? {}).filter(i => i.type === 'cyberware');
    if (!ware.length) continue;
    const want = PRINTED[doc.name] ?? 'Standard';
    t.eq(`${doc.name}: cyberware is ${want}`, [...new Set(ware.map(i => i.system.grade))], [want]);
    if (want === 'Standard') continue;
    seen.add(doc.name);
    const entry = CONTACT_GRADES.find(c => c.contact === doc.name);
    t.eq(`${doc.name}: table matches the pack actor`, [entry?.id, entry?.grade], [doc._id, want]);
    t.eq(`${doc.name}: every implant is in the table`, ware.map(i => i.name).sort(), entry.items.map(r => r[0]).sort());
    const mult = want === 'Alpha' ? 2 : 4;
    for (const i of ware) {
      const s = i.system;
      t.is(`${doc.name} · ${i.name}: Essence is the graded figure`, s.essenceCost,
        SR3EActor.gradedEssenceCost(s.essenceCostBase, s.grade));
      t.is(`${doc.name} · ${i.name}: graded once`,
        SR3EActor.gradedEssenceCost(SR3EActor.baseEssenceCost(i), s.grade), s.essenceCost);
      t.is(`${doc.name} · ${i.name}: cost ×${mult}`, s.cost, s.costBase * mult);
    }
    t.eq(`${doc.name}: a re-run changes nothing`, J.plan(entry, Object.values(embedded)), []);
  }
  t.eq('all four graded contacts are in the pack', [...seen].sort(), Object.keys(PRINTED).sort());

  // Betaware availability, as the dropdown does it (+5, time × 1.5); alphaware's is unchanged.
  t.is('beta availability', J.availability('3/24 hours', 'Beta'), '8/36 hours');
  t.is('alpha availability', J.availability('3/24 hours', 'Alpha'), '3/24 hours');

  // The generator says the same.
  const macro = src('scripts/macros/populate-mr-johnsons-contacts.js');
  const spans = [...parseGenerator(macro).values()].sort((a, z) => a._start - z._start);
  spans.forEach((e, i) => {
    const block = macro.slice(e._end, spans[i + 1]?._start ?? macro.length);
    const grades = [...block.matchAll(/\bcyberware\('[^']*',\s*[\d.]+(?:,\s*'([^']*)')?/g)].map(m => m[1] ?? 'Standard');
    if (!grades.length) return;
    t.eq(`generator · ${e.name}: grade`, [...new Set(grades)], [PRINTED[e.name] ?? 'Standard']);
  });

  // The migration's gate and exact-old-value rule.
  const merc = CONTACT_GRADES.find(c => c.contact === 'Mercenary');
  const wired = (system = {}) => ({ _id: 'w', type: 'cyberware', name: 'Wired Reflexes [2]',
    system: { grade: 'Standard', essenceCost: 3, cost: 165000, availability: '4/8 days', ...system } });
  const contact = (items, over = {}) => ({ name: 'Mercenary', type: 'character', items,
    _stats: { compendiumSource: `Compendium.The2ndChumming3e.${CONTACTS_PACK}.Actor.${merc.id}` }, ...over });
  t.eq('old Standard implant is regraded', J.migrate(contact([wired()]))?.updates, [{ _id: 'w',
    'system.grade': 'Alpha', 'system.essenceCost': 2.4, 'system.essenceCostBase': 3,
    'system.cost': 330000, 'system.costBase': 165000,
    'system.availability': '4/8 days', 'system.availabilityBase': '4/8 days' }]);
  t.is('a GM’s grade is kept', J.migrate(contact([wired({ grade: 'Delta' })])), null);
  t.is('a GM’s price is kept', J.migrate(contact([wired({ cost: 1000 })])), null);
  t.is('a GM’s Essence is kept', J.migrate(contact([wired({ essenceCost: 2 })])), null);
  t.is('an implant already graded from the sheet is left', J.migrate(contact([wired({ essenceCostBase: 3 })])), null);
  t.is('a player character with the same implant is left', J.migrate(contact([wired()], { name: 'Ploder', _stats: {} })), null);
  t.is('copied from another pack is left', J.migrate(contact([wired()],
    { type: 'npc', _stats: { compendiumSource: 'Compendium.x.y.Actor.z' } })), null);
  t.ok('a sourceless NPC of that name is regraded', !!J.migrate(contact([wired()], { type: 'npc', _stats: {} })));
  t.ok('an edited availability is not overwritten',
    !('system.availability' in J.migrate(contact([wired({ availability: '9/9 days' })])).updates[0]));

  const mig = src('scripts/SR3EMigrations.js');
  t.ok('0.10.0 migration uses JohnsonGrades.migrate', /fixActorItems:\s*actor => JohnsonGrades\.migrate\(actor\)/.test(mig));
}
