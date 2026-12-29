/**
 * The Little Black Book contacts against the printed pages (LBB pp.38-68): the pack's corrected facts and the 0.10.0 migration.
 * `scripts/data/johnson-corrections.mjs`.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { JohnsonCorrections as J, CORRECTIONS } from '../scripts/data/johnson-corrections.mjs';
import { CONTACTS_PACK } from '../scripts/data/johnson-gear-fixes.mjs';
import { readSource } from './helpers/source.mjs';

export const name = 'johnson-corrections';
const DIR = new URL('../packs-src/sr3e-mr-johnsons-contacts/', import.meta.url);
const SRC = id => `Compendium.The2ndChumming3e.${CONTACTS_PACK}.Actor.${id}`;

export async function run(t) {
  // The Little Black Book's own entries; the Matrix contacts beside them are generated (tests/matrix-contacts.test.mjs).
  const pack = new Map(readdirSync(DIR).filter(f => !f.startsWith('_folder')).map(f => JSON.parse(readFileSync(new URL(f, DIR), 'utf8')))
    .filter(j => j.doc.flags?.The2ndChumming3e?.generatedBy !== 'build-matrix-contacts')
    .map(j => [j.doc.name, { ...j.doc, items: Object.values(j.embedded) }]));
  t.eq('all 62 contacts', pack.size, 62);
  const items = (who, type, n) => pack.get(who).items.filter(i => i.type === type && i.name === n);
  const one = (who, type, n) => items(who, type, n)[0];
  const skill = (who, n) => one(who, 'skill', n)?.system.rating ?? 0;
  const base = (who, ...keys) => keys.map(k => pack.get(who).system.attributes[k].base);

  // ── Natural figures as the base; the ware gives the bracketed one ────────
  t.eq('Mercenary p.40: B 6 (7), Q 4 (6), S 5 (7)', base('Mercenary', 'body', 'quickness', 'strength'), [6, 4, 5]);
  t.eq('Freedom Fighter p.46: Q 3 (5), S 5 (7)', base('Freedom Fighter', 'quickness', 'strength'), [3, 5]);
  t.eq('Cybersurgeon p.65: I 6 (7)', base('Elite Black Clinic Cybersurgeon', 'intelligence'), [6]);
  t.eq('Wiz Kid p.61: M 6 (7)', base('Wiz Kid Ganger', 'magic'), [6]);
  t.ok('…the 7th point is a working Power Focus',
    one('Wiz Kid Ganger', 'gear', 'Power Focus (Rating 1)').system.focusActive === true);
  const sum = (who, field) => J.bonus(pack.get(who).items, field);
  for (const [who, key, field, shown] of [['Mercenary', 'quickness', 'bonusQui', 6], ['Mercenary', 'strength', 'bonusStr', 7],
    ['Freedom Fighter', 'quickness', 'bonusQui', 5], ['Freedom Fighter', 'strength', 'bonusStr', 7],
    ['Elite Black Clinic Cybersurgeon', 'intelligence', 'bonusInt', 7], ['Mr. Fix-It', 'strength', 'bonusStr', 11]]) {
    t.eq(`${who}: ${key} base + ware = ${shown}`, base(who, key)[0] + sum(who, field), shown);
  }
  t.eq('Ghoul p.52: Essence 5 recorded', [pack.get('Ghoul (Human Ghoul)').system.attributes.essence.lost,
    pack.get('Ghoul (Human Ghoul)').system.attributes.essence.value], [1, 5]);
  t.eq('…and no Karma Pool', pack.get('Ghoul (Human Ghoul)').system.karmaPool, 0);

  // ── Weapon skills a weapon can find (SR3EItem matches by name) ───────────
  const bad = /^(Pistol|SMG|Shotgun|Rifle|Assault Rifle|Submachine Gun|Throwing|Polearms\/Staffs)$/;
  const unmatched = [...pack.values()].flatMap(a => a.items.filter(i => i.type === 'skill' && bad.test(i.name)).map(i => `${a.name}: ${i.name}`));
  t.eq('no skill a weapon cannot find', unmatched, []);

  // ── Skills, powers, gear the pages print ─────────────────────────────────
  t.eq('Triad Signs 4', skill('Triad Member', 'Triad Signs'), 4);
  t.eq('…no skill copies of adept powers', [skill('Triad Member', 'Mystic Armor'), skill('Triad Member', 'Improved Reflexes')], [0, 0]);
  const reflex = one('Triad Member', 'adeptpower', 'Improved Reflexes').system;
  t.eq('…Improved Reflexes 2', [reflex.level, reflex.bonusRea, reflex.bonusInitDice], [2, 4, 2]);
  t.eq('…Quickness 6 (7)', one('Triad Member', 'adeptpower', 'Improved Physical Attribute (Quickness)').system.bonusQui, 1);
  t.ok('…Killing Hands (M) has its level', !!one('Triad Member', 'adeptpower', 'Killing Hands STR(Medium)'));
  t.eq('Talismongering: pp.59-61', ['Lorekeeper', 'Antiquities and Oddities Dealer', 'Talislegger'].map(w => skill(w, 'Talismongering')), [3, 4, 7]);
  t.eq('Artificer p.60: Woodworking 4', skill('Artificer/Enchanter', 'Woodworking'), 4);
  t.eq('Corp Scientist p.49', skill('Corp Scientist', '[Relevant Related Field]'), 6);
  t.eq('City Services Worker pp.67-68', ['[Specialty Skill (Electrical Systems, Sewers, etc.)]', 'City Knowledge', 'Combat Biker',
    'Gang Territories', 'Horror Trids'].map(n => skill('City Services Worker', n)), [5, 5, 3, 3, 4]);
  t.eq('Simsense Star p.43: Simlink 8', one('Simsense Star', 'cyberware', 'SimLink Simrig [8]')?.system.rating, 8);
  t.eq('Muckraker p.42: the cyberears', ['Ears Cyber Replacement', 'Ear Hearing Amplification', 'Ear Recorder', 'Sound Filter']
    .filter(n => !one('Earnest Muckraker', 'cyberware', n)), []);
  t.eq('surveillance numbers are ratings', ['Shotgun Microphone [Rating 4]', 'Dataline Tap [Rating 5]', 'Micro-camcorder [Rating 4]']
    .map(n => one('Sleazy Tabloid Reporter', 'gear', n)?.system.rating), [4, 5, 4]);
  t.eq('the fire coat is armour [4/2]', ['ballistic', 'impact']
    .map(k => one('Firefighter', 'armor', 'Fire-resistant Coat (6 Points Fire Resistance)')?.system[k]), [4, 2]);
  for (const [who, type, n] of [['Corporate Security Guard', 'medical', 'Medkit'], ['Freedom Fighter', 'gear', 'Survival Kit'],
    ['Yakuza Elder', 'gear', 'Tres Chic Clothing (traditional Japanese and corporate style)']]) t.ok(`${who} has ${n}`, !!one(who, type, n));
  t.ok('every item is listed on its actor', readdirSync(DIR).filter(f => !f.startsWith('_folder')).every(f => {
    const j = JSON.parse(readFileSync(new URL(f, DIR), 'utf8'));
    return j.doc.items.slice().sort().join() === Object.values(j.embedded).map(i => i._id).sort().join();
  }));

  // ── The corrected pack needs nothing: the migration is idempotent on it ──
  t.eq('nothing left to correct in the pack', CORRECTIONS.filter(c => {
    const a = pack.get(c.contact);
    return J.plan({ ...a, type: 'npc', _stats: { compendiumSource: SRC(c.id) } }, a.items);
  }).map(c => c.contact), []);
  t.eq('every entry names a pack contact and its id', CORRECTIONS.filter(c => pack.get(c.contact)?._id !== c.id).map(c => c.contact), []);

  // ── An old copy ──────────────────────────────────────────────────────────
  const actor = (who, id, system, list = []) => ({ name: who, type: 'npc', system, items: list, _stats: { compendiumSource: SRC(id) } });
  const attrs = o => ({ attributes: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { base: v }])) });
  const mr = { id: 'w', type: 'cyberware', name: 'Muscle Replacement [2]', system: { bonusQui: 2, bonusStr: 2 } };
  const fighter = q => actor('Freedom Fighter', 'oETiCqM9UZymWdxs', attrs({ quickness: q }), [mr]);
  t.eq('the doubled Quickness is put back', J.plan(fighter(5))?.actorUpdate ?? null, { 'system.attributes.quickness.base': 3 });
  t.is("a GM's own Quickness is kept", J.plan(fighter(4))?.actorUpdate ?? null, null);
  t.is('without the ware the base is left', J.plan({ ...fighter(5), items: [] })?.actorUpdate ?? null, null);

  const vendor = list => actor('Street Vendor', 'EWjdPB35st93LwNI', {}, list);
  const pistol = (rating, n = 'Pistol') => ({ id: 'p', type: 'skill', name: n, system: { rating } });
  t.eq('Pistol → Pistols', J.plan(vendor([pistol(2)])).updates, [{ _id: 'p', name: 'Pistols', 'system.skillName': 'Pistols' }]);
  const up = J.plan(vendor([pistol(3)]))?.updates ?? [];
  t.eq('a raised skill gets the name its gun looks for, and nothing else: the rating stays', up, [{ _id: 'p', name: 'Pistols', 'system.skillName': 'Pistols' }]);
  t.is('…not when a Pistols is already there', J.plan(vendor([pistol(3), { ...pistol(4, 'Pistols'), id: 'q' }])), null);
  t.is('not beside a Pistols the GM added', J.plan(vendor([pistol(2), { ...pistol(4, 'Pistols'), id: 'q' }])), null);

  const ghoul = (lost, karmaPool = 1) => actor('Ghoul (Human Ghoul)', 'ZAYOZptSrv7kUZ1e',
    { karmaPool, notes: '<p>LBB, p.52. PR 2. Karma Pool 1.</p>', attributes: { essence: { lost } } });
  t.eq('the Ghoul', J.plan(ghoul(null))?.actorUpdate,
    { 'system.attributes.essence.lost': 1, 'system.karmaPool': 0, 'system.notes': '<p>LBB, p.52. PR 2.</p>' });
  t.is('recorded Essence and a spent-to-taste pool are kept', J.plan(ghoul(0, 2)), null);

  const owned = () => actor('City Services Worker', 'ppuq7ZVD1W4j62Be', {}, [pistol(2, 'City Knowledge')]);
  t.eq('adds only what is absent', J.plan(owned()).adds.length, 4);
  const src = { items: pack.get('City Services Worker').items.map(i => ({ ...i })) };
  const made = await J.migrate(owned(), async () => src);
  t.eq('copied from the corrected pack contact, without ids', [made.creates.length, made.creates.some(c => c._id)], [4, false]);
  t.eq('…as a data fix', made.options, { sr3eDataFix: true });
  t.is('a missing copy changes nothing', await J.migrate(owned(), async () => null), null);
  t.is('a copy of something else is not touched', J.entryFor({ name: 'Street Vendor', type: 'npc', _stats: { compendiumSource: 'Actor.x' } }), null);

  t.ok('the migration runs it', /fixActorItems: actor => JohnsonCorrections\.migrate\(actor\)/.test(readSource('scripts/SR3EMigrations.js')));
}
