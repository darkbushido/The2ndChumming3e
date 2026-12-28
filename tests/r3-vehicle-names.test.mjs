/**
 * Rigger 3 vehicle names and chassis types · TODO 240 — the packs and the 0.10.0 world migration.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { PackFixes0100, R3_VEHICLE_FIXES } from '../scripts/data/pack-corrections-0-10-0.mjs';
import { PAGE_ROWS } from '../scripts/data/book-pages-0-10-0.mjs';
import { VmDescriptions } from '../scripts/data/vehicle-matrix-descriptions.mjs';

export const name = 'r3-vehicle-names';

const PACKS = new URL('../packs-src/', import.meta.url);
const load = pack => readdirSync(new URL(`${pack}/`, PACKS)).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(readFileSync(new URL(`${pack}/${f}`, PACKS), 'utf8')).doc);

export async function run(t) {
  const docs = [...load('sr3e-r3-vehicles'), ...load('sr3e-r3-drones')];
  const byName = new Map(docs.map(d => [d.name, d]));

  // The pack.
  t.eq('no Rigger 3 name is a single letter or a one-word stub for a model',
    docs.filter(d => d.name.length < 4 || ['Lockheed', 'Aeroquip', 'Biohm', 'Harland'].includes(d.name)).map(d => d.name), []);
  for (const r of R3_VEHICLE_FIXES) {
    t.ok(`the shipped name "${r.from}" is gone or is the printed one`, r.to ? !byName.has(r.from) : byName.has(r.from));
    const d = byName.get(r.to ?? r.from);
    t.ok(`${r.to ?? r.from} is in the pack`, !!d);
    if (r.type) t.eq(`${d.name} is typed ${r.type[1]}`, d.system.vehicleType, r.type[1]);
    t.eq(`${d.name} carries the page its row is printed on`, d.system.bookPage, PAGE_ROWS.find(p => p.name === d.name)?.to ?? r.page);
  }
  t.eq('an aircraft with a stall speed is never typed car, boat or ship',
    docs.filter(d => d.system.stallSpeed > 0 && ['car', 'boat', 'ship', 'submarine', 'motorcycle'].includes(d.system.vehicleType)).map(d => d.name), []);
  t.eq('the Lockheed C-260 Transport, Lockheed Arrow and Grande Concorde are fixed-wing',
    ['Lockheed C-260 Transport', 'Lockheed Arrow HSCT', 'A/S-K Grande Concorde Semiballistic'].map(n => byName.get(n)?.system.vehicleType),
    ['fixedwing', 'fixedwing', 'fixedwing']);
  t.eq('the N-C Bergen road train is a ground vehicle', ['N-C Bergen(tractor)', 'N-C Bergen(trailer)'].map(n => byName.get(n).system.vehicleType), ['car', 'car']);
  t.eq('the Vulkan Electronaut mini-sub is a submarine', byName.get('Vulkan Electronaut').system.vehicleType, 'submarine');
  t.eq('no document\'s generated note names the wrong kind', docs.filter(d => !String(d.system.notes).includes(
    VmDescriptions.entryOf(d).does)).map(d => d.name), []);

  // The migration.
  const note = d => VmDescriptions.noteFor(VmDescriptions.entryOf(d));
  const shipped = (name, page, type) => {
    const a = { type: 'vehicle', name, system: { vehicleType: type, bookPage: page, notes: 'Rigger Adaption', attributes: { speed: { value: 1000 } } } };
    a.system.notes += `\n${note(a)}`;
    return a;
  };
  const a = shipped('A', 'r3.192', 'car');
  const d = PackFixes0100.fixActor(a) ?? {};
  t.eq('"A" becomes the Grande Concorde, fixed-wing', [d.name, d['system.vehicleType']], ['A/S-K Grande Concorde Semiballistic', 'fixedwing']);
  t.ok('its note is rebuilt for an aircraft', String(d['system.notes']).includes('A fixed-wing aircraft') && !String(d['system.notes']).includes('wheeled'));
  t.ok('the text above the note is kept', String(d['system.notes']).startsWith('Rigger Adaption\n'));
  t.eq('a drone "P" is only renamed', PackFixes0100.fixActor({ type: 'vehicle', name: 'P', system: { vehicleType: 'drone', bookPage: 'r3.176' } }),
    { name: 'Pratt & Whitney Sundowner' });
  t.eq('Lockheed C-260 keeps its name and changes type only', Object.keys(PackFixes0100.fixActor(shipped('Lockheed C-260 Transport', 'r3.178', 'car')) ?? {}), ['system.vehicleType', 'system.notes']);
  const own = { img: 'worlds/mine.webp', prototypeToken: { texture: { src: 'worlds/mine.webp' }, width: 1, height: 1 } };
  t.eq('a GM-edited note and a chosen picture are left, the type still fixed', Object.keys(PackFixes0100.fixActor({ ...a, ...own, system: { ...a.system, notes: 'my own text' } }) ?? {}), ['name', 'system.vehicleType']);
  t.ok('a restored name gets its drawn picture in the same pass, so a second run finds nothing', /vehicles\/airliner-orange\.svg$/.test(d.img ?? '') && d['prototypeToken.width'] === 30);
  t.eq('a GM who retyped it is left alone', PackFixes0100.fixActor({ ...a, system: { ...a.system, vehicleType: 'military' } }), null);
  t.eq('a different "A" (another book page) is not touched', PackFixes0100.fixActor({ ...a, system: { ...a.system, bookPage: 'sr3.1' } }), null);
  t.eq('a renamed copy is not touched', PackFixes0100.fixActor({ ...a, name: 'My jet' }), null);
  t.eq('an already-corrected copy is not touched (idempotent)', PackFixes0100.fixActor({ ...a, name: d.name, system: { ...a.system, vehicleType: 'fixedwing' } }), null);
  t.eq('an unrelated vehicle', PackFixes0100.fixActor({ type: 'vehicle', name: 'Honda Viking', system: { vehicleType: 'motorcycle', bookPage: 'r3.158' } }), null);
  t.eq('a character is never touched', PackFixes0100.fixActor({ type: 'character', name: 'A', system: { bookPage: 'r3.192', vehicleType: 'car' } }), null);
}
