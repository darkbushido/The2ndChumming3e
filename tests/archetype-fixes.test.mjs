/** Sample characters: decks ship equipped, (E)/(F) spells carry their limit · TODO 329, 330 (SR3 p.67, p.207). */
import { readFileSync, readdirSync } from 'node:fs';
import { ArchetypeFixes, SAMPLE_DECKS, SAMPLE_SPELL_LIMITS, LIMIT_SIDE } from '../scripts/data/archetype-fixes.mjs';

export const name = 'archetype-fixes';
const read = rel => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const DIR = 'packs-src/sr3e-sr3-archetypes';
const actors = readdirSync(new URL(`../${DIR}`, import.meta.url)).filter(f => f.endsWith('.json') && !f.startsWith('_'))
  .map(f => JSON.parse(read(`${DIR}/${f}`)))
  .map(f => ({ ...f.doc, items: Object.values(f.embedded ?? {}).filter(v => v?.type) }));
const byName = n => actors.find(a => a.name === n);

export async function run(t) {
  // The pack (TODO 329): each sample's deck is equipped and is a real cyberdeck item it carries.
  for (const [who, deck] of Object.entries(SAMPLE_DECKS)) {
    const a = byName(who);
    t.ok(`${who} is in the pack`, !!a);
    const it = a.items.find(i => i._id === a.system.equippedCyberdeck);
    t.ok(`${who}'s equipped deck is the ${deck}, a cyberdeck it carries`, it?.name === deck && it?.type === 'cyberdeck');
  }
  // The pack (TODO 330): the record sheet's (E)/(F) spells carry the limit.
  for (const [who, spells] of Object.entries(SAMPLE_SPELL_LIMITS)) {
    const items = byName(who).items;
    for (const [spell, field] of Object.entries(spells)) {
      t.eq(`${who}: ${spell} has ${field} = ${LIMIT_SIDE}`, items.find(i => i.name === spell)?.system?.[field], LIMIT_SIDE);
    }
  }
  // The data file's marks and the migration's table agree (one source per sample).
  const data = read('tools/data/core-archetypes.mjs');
  t.eq('every (E)/(F) mark in the data is in the migration table',
    [...data.matchAll(/sp\('([^']+)', (\d), '(Exclusive|Fetish)'\)/g)].map(m => `${m[1]} (F${m[2]})|limit${m[3]}`).sort(),
    Object.values(SAMPLE_SPELL_LIMITS).flatMap(o => Object.entries(o).map(([k, v]) => `${k}|${v}`)).sort());

  // The migration: fills blanks only.
  const deck = { id: 'd1', name: 'CMT Avatar', type: 'cyberdeck' };
  t.eq('equips the decker\'s deck while none is', ArchetypeFixes.fixActor({ type: 'character', name: 'Combat Decker', system: { equippedCyberdeck: '' }, items: [deck] }),
    { 'system.equippedCyberdeck': 'd1' });
  t.eq('leaves a deck already equipped', ArchetypeFixes.fixActor({ type: 'character', name: 'Combat Decker', system: { equippedCyberdeck: 'x' }, items: [deck] }), null);
  t.eq('leaves a renamed actor', ArchetypeFixes.fixActor({ type: 'character', name: 'Jo', system: {}, items: [deck] }), null);
  t.eq('leaves two matching decks (ambiguous)', ArchetypeFixes.fixActor({ type: 'npc', name: 'The Tech-Wiz', system: {},
    items: [{ ...deck, name: 'Novatech Hyperdeck-6' }, { ...deck, id: 'd2', name: 'Novatech Hyperdeck-6' }] }), null);
  t.eq('leaves a vehicle', ArchetypeFixes.fixActor({ type: 'vehicle', name: 'Combat Decker', system: {}, items: [deck] }), null);
  const mage = { name: 'Combat Mage' };
  t.eq('sets Manaball Exclusive', ArchetypeFixes.fixItem({ type: 'spell', name: 'Manaball (F5)', parent: mage, system: { limitExclusive: '' } }),
    { 'system.limitExclusive': 'drain' });
  t.eq('keeps a side the GM chose', ArchetypeFixes.fixItem({ type: 'spell', name: 'Manaball (F5)', parent: mage, system: { limitExclusive: 'learning' } }), null);
  t.eq('leaves another mage\'s Manaball', ArchetypeFixes.fixItem({ type: 'spell', name: 'Manaball (F5)', parent: { name: 'X' }, system: {} }), null);
  t.eq('sets the Tribal Shaman\'s Heal Fetish', ArchetypeFixes.fixItem({ type: 'spell', name: 'Heal (F5)', parent: { name: 'Tribal Shaman' }, system: {} }),
    { 'system.limitFetish': 'drain' });

  // Wired into the 0.10.0 migrations.
  t.ok('the migration list calls ArchetypeFixes for actors and items',
    /fixActor: actor => ArchetypeFixes\.fixActor\(actor\),\s*fixItem: item => ArchetypeFixes\.fixItem\(item\)/.test(read('scripts/SR3EMigrations.js')));
}
